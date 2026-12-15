import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  areJidsSameUser,
  fetchLatestBaileysVersion,
  jidNormalizedUser,
  useMultiFileAuthState as loadMultiFileAuthState,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import QRCode from 'qrcode';
import qrcodeTerminal from 'qrcode-terminal';
import {
  broadcastEvent,
  confirmClaim,
  getClaimById,
  getClaims,
  markClaimWaNotified,
  resolveClaimForReply,
} from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.join(__dirname, 'auth_info');

const TYPE_HEADINGS = {
  coupon: '🎟️ Birthday Ticket Claimed',
  date: '📅 Date Night Claimed',
  vault: '🔐 Secret Vault Unlocked',
  wish: '🎂 Birthday Wish Made',
};

let sock = null;
let connectionStatus = 'starting';
let latestQr = null;
let latestQrDataUrl = null;
let lastError = null;
let reconnectTimer = null;
let isShuttingDown = false;
let connectedBootSeconds = Math.floor(Date.now() / 1000);

const botSentMessageIds = new Set();
const pendingClaimQueue = [];

function normalizePhoneToJid(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return null;
  return `${digits}@s.whatsapp.net`;
}

function getTargetJid() {
  const configured = normalizePhoneToJid(process.env.MY_WHATSAPP_NUMBER);
  if (configured) return configured;
  if (sock?.user?.id) return jidNormalizedUser(sock.user.id);
  return null;
}

function setStatus(nextStatus, extra = {}) {
  connectionStatus = nextStatus;
  if ('qr' in extra) latestQr = extra.qr;
  if ('qrDataUrl' in extra) latestQrDataUrl = extra.qrDataUrl;
  if ('error' in extra) lastError = extra.error;
  broadcastEvent('whatsapp:status', getWhatsAppStatus());
}

export function getWhatsAppStatus() {
  const targetJid = getTargetJid();
  const myPnJid = sock?.user?.id ? jidNormalizedUser(sock.user.id) : null;
  const isSelfChat = Boolean(targetJid && myPnJid && areJidsSameUser(targetJid, myPnJid));

  return {
    status: connectionStatus,
    qrDataUrl: latestQrDataUrl,
    hasQr: Boolean(latestQr),
    lastError,
    user: sock?.user
      ? {
          id: jidNormalizedUser(sock.user.id),
          name: sock.user.name || null,
        }
      : null,
    targetJid,
    targetMode: isSelfChat ? 'self-chat' : targetJid ? 'direct-number' : 'unconfigured',
    queuedNotifications: pendingClaimQueue.length,
  };
}

function extractTextFromMessage(message) {
  if (!message) return '';
  if (message.conversation) return message.conversation;
  if (message.extendedTextMessage?.text) return message.extendedTextMessage.text;
  if (message.imageMessage?.caption) return message.imageMessage.caption;
  if (message.videoMessage?.caption) return message.videoMessage.caption;
  if (message.ephemeralMessage?.message) {
    return extractTextFromMessage(message.ephemeralMessage.message);
  }
  if (message.viewOnceMessage?.message) {
    return extractTextFromMessage(message.viewOnceMessage.message);
  }
  return '';
}

function extractQuotedStanzaId(message) {
  if (!message) return null;
  if (message.extendedTextMessage?.contextInfo?.stanzaId) {
    return message.extendedTextMessage.contextInfo.stanzaId;
  }
  if (message.ephemeralMessage?.message) {
    return extractQuotedStanzaId(message.ephemeralMessage.message);
  }
  return null;
}

function formatClaimNotification(claim) {
  const heading = TYPE_HEADINGS[claim.type] || '✨ New Birthday Event';
  const lines = [
    `*${heading}* [${claim.shortCode}]`,
    `From: *${claim.herName}*`,
    `Item: *${claim.title}*`,
  ];

  if (claim.description) {
    lines.push(`Details: ${claim.description}`);
  }
  if (claim.herNote) {
    lines.push(`Her note: "${claim.herNote}"`);
  }

  lines.push(
    '',
    `Reply to this message (or type *#${claim.shortCode} your message*) to send a live confirmation back to her birthday site.`
  );

  return lines.join('\n');
}

async function sendBotText(jid, text) {
  if (!sock || connectionStatus !== 'connected') {
    return null;
  }
  const sent = await sock.sendMessage(jid, { text });
  if (sent?.key?.id) {
    botSentMessageIds.add(sent.key.id);
    if (botSentMessageIds.size > 500) {
      const first = botSentMessageIds.values().next().value;
      botSentMessageIds.delete(first);
    }
  }
  return sent;
}

async function flushPendingNotifications() {
  if (!sock || connectionStatus !== 'connected' || pendingClaimQueue.length === 0) {
    return;
  }
  const queueCopy = [...pendingClaimQueue];
  pendingClaimQueue.length = 0;

  for (const claimId of queueCopy) {
    const claim = getClaimById(claimId);
    if (claim) {
      await notifyClaimOnWhatsApp(claim);
    }
  }
}

export async function notifyClaimOnWhatsApp(claim) {
  const targetJid = getTargetJid();
  if (!sock || connectionStatus !== 'connected' || !targetJid) {
    if (!pendingClaimQueue.includes(claim.id)) {
      pendingClaimQueue.push(claim.id);
    }
    return { sent: false, queued: true };
  }

  try {
    const text = formatClaimNotification(claim);
    const sent = await sendBotText(targetJid, text);
    markClaimWaNotified(claim.id, sent?.key?.id || null);
    return { sent: true, waMessageId: sent?.key?.id || null };
  } catch (err) {
    console.error('[WhatsApp] Failed to send notification:', err?.message || err);
    if (!pendingClaimQueue.includes(claim.id)) {
      pendingClaimQueue.push(claim.id);
    }
    return { sent: false, error: err?.message || 'Send failed' };
  }
}

export async function notifyClaimCommentOnWhatsApp(claim, comment) {
  const targetJid = getTargetJid();
  if (!sock || connectionStatus !== 'connected' || !targetJid) {
    return { sent: false, skipped: true };
  }

  try {
    const text = [
      `💬 *New Comment on ${claim.title}* [${claim.shortCode}]`,
      `From: *${comment.author}*`,
      `"${comment.text}"`,
    ].join('\n');
    const sent = await sendBotText(targetJid, text);
    return { sent: true, waMessageId: sent?.key?.id || null };
  } catch (err) {
    console.error('[WhatsApp] Failed to send comment notification:', err?.message || err);
    return { sent: false, error: err?.message || 'Send failed' };
  }
}

async function handleIncomingReply(msg) {
  const keyId = msg.key?.id;
  if (!keyId || botSentMessageIds.has(keyId)) return;

  const ts = Number(msg.messageTimestamp || 0);
  if (ts > 0 && ts < connectedBootSeconds - 5) return;

  const remoteJid = msg.key?.remoteJid;
  if (!remoteJid || remoteJid === 'status@broadcast') return;

  const targetJid = getTargetJid();
  const myPnJid = sock?.user?.id ? jidNormalizedUser(sock.user.id) : null;
  const myLidJid = sock?.user?.lid ? jidNormalizedUser(sock.user.lid) : null;

  const isOwnChat =
    (myPnJid && areJidsSameUser(remoteJid, myPnJid)) ||
    (myLidJid && areJidsSameUser(remoteJid, myLidJid));

  const isTargetDirectChat =
    targetJid && myPnJid && !areJidsSameUser(targetJid, myPnJid) && areJidsSameUser(remoteJid, targetJid);

  // Accept replies either in your own "Message Yourself" chat (fromMe)
  // or from MY_WHATSAPP_NUMBER when paired on a secondary number (!fromMe).
  const isAuthorizedSelfReply = isOwnChat && Boolean(msg.key?.fromMe);
  const isAuthorizedDirectReply = isTargetDirectReply(isTargetDirectChat, msg.key?.fromMe);

  if (!isAuthorizedSelfReply && !isAuthorizedDirectReply) return;

  const text = extractTextFromMessage(msg.message).trim();
  if (!text) return;

  if (/^(status|pending|claims)$/i.test(text)) {
    const all = getClaims();
    const pending = all.filter((c) => c.status === 'pending');
    const summary =
      pending.length === 0
        ? '✨ No pending claims right now.'
        : pending
            .slice(0, 8)
            .map((c) => `• *[${c.shortCode}]* ${c.title}${c.herNote ? ` ("${c.herNote}")` : ''}`)
            .join('\n');
    await sendBotText(remoteJid, `📋 *Pending Claims (${pending.length}):*\n${summary}`);
    return;
  }

  const quotedWaMessageId = extractQuotedStanzaId(msg.message);
  const hasPending = getClaims().some((c) => c.status === 'pending');

  const resolved = resolveClaimForReply({
    quotedWaMessageId,
    text,
    // In direct 2-number chat, any reply can confirm; in self-chat, only fall back when a claim is pending
    allowLatestFallback: isAuthorizedDirectReply || hasPending,
  });

  if (!resolved) return;

  // In self-chat without a quote or #CODE, only auto-match if the matched claim is actually pending
  if (isAuthorizedSelfReply && !quotedWaMessageId && !/#?[CDWV]\d+/i.test(text) && resolved.claim.status !== 'pending') {
    return;
  }

  const senderDisplayName = process.env.SENDER_DISPLAY_NAME || 'Papad';
  const confirmed = confirmClaim(resolved.claim.id, {
    message: resolved.cleanMessage,
    source: 'whatsapp',
    senderName: senderDisplayName,
  });

  if (confirmed) {
    await sendBotText(
      remoteJid,
      `✅ Live on ${confirmed.herName}'s Birthday Site for *[${confirmed.shortCode}] ${confirmed.title}*:\n"${confirmed.confirmation.message}"`
    );
  }
}

function isTargetDirectReply(isTargetDirectChat, fromMe) {
  return Boolean(isTargetDirectChat && !fromMe);
}

export async function startWhatsApp() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  setStatus('connecting', { error: null });

  const { state, saveCreds } = await loadMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }));

  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: Browsers.windows('Birthday Universe'),
    syncFullHistory: false,
    markOnlineOnConnect: false,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      let qrDataUrl = null;
      try {
        qrDataUrl = await QRCode.toDataURL(qr, { width: 300, margin: 2 });
      } catch {
        // Terminal QR still works even if data URL generation fails
      }
      setStatus('qr', { qr, qrDataUrl, error: null });
      console.log('\n[WhatsApp] Scan this QR code in WhatsApp -> Linked Devices -> Link a Device:');
      qrcodeTerminal.generate(qr, { small: true });
      console.log('[WhatsApp] Or open http://localhost:' + (process.env.PORT || 3001) + '/whatsapp-setup in your browser.\n');
    }

    if (connection === 'open') {
      connectedBootSeconds = Math.floor(Date.now() / 1000);
      setStatus('connected', { qr: null, qrDataUrl: null, error: null });
      console.log(`[WhatsApp] Connected as ${sock.user?.name || sock.user?.id}`);
      await flushPendingNotifications();
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      if (loggedOut) {
        console.warn('[WhatsApp] Session logged out. Resetting auth and generating a fresh QR...');
        setStatus('logged_out', { qr: null, qrDataUrl: null, error: 'Logged out from WhatsApp' });
        rmSync(AUTH_DIR, { recursive: true, force: true });
        if (!isShuttingDown) {
          reconnectTimer = setTimeout(() => {
            startWhatsApp().catch((err) => console.error('[WhatsApp] Restart error:', err));
          }, 1500);
        }
        return;
      }

      const reason = lastDisconnect?.error?.message || `Disconnected (${statusCode || 'unknown'})`;
      setStatus('connecting', { error: reason });
      if (!isShuttingDown) {
        reconnectTimer = setTimeout(() => {
          startWhatsApp().catch((err) => console.error('[WhatsApp] Reconnect error:', err));
        }, 3000);
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      try {
        await handleIncomingReply(msg);
      } catch (err) {
        console.error('[WhatsApp] Incoming message handler error:', err?.message || err);
      }
    }
  });
}

export async function resetWhatsAppSession() {
  try {
    await sock?.logout();
  } catch {
    // Ignore socket logout errors if already closed
  }
  rmSync(AUTH_DIR, { recursive: true, force: true });
  await startWhatsApp();
}

export function stopWhatsApp() {
  isShuttingDown = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  try {
    sock?.end(undefined);
  } catch {
    // Ignore close errors on shutdown
  }
}
