import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const CLAIMS_FILE = path.join(DATA_DIR, 'claims.json');

const TYPE_PREFIX = {
  coupon: 'C',
  date: 'D',
  wish: 'W',
  vault: 'V',
};

const sseClients = new Set();
let claims = loadClaimsFromDisk();

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadClaimsFromDisk() {
  try {
    if (!existsSync(CLAIMS_FILE)) return [];
    const raw = readFileSync(CLAIMS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((c) => ({
      ...c,
      comments: Array.isArray(c.comments) ? c.comments : [],
    }));
  } catch {
    return [];
  }
}

function saveClaimsToDisk() {
  ensureDataDir();
  writeFileSync(CLAIMS_FILE, JSON.stringify(claims, null, 2), 'utf8');
}

function nextShortCode(type) {
  const prefix = TYPE_PREFIX[type] || 'X';
  const count = claims.filter((c) => c.shortCode?.startsWith(prefix)).length;
  return `${prefix}${count + 1}`;
}

export function subscribeStream(res) {
  sseClients.add(res);
  return () => {
    sseClients.delete(res);
  };
}

export function broadcastEvent(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
}

export function getClaims() {
  return [...claims];
}

export function getClaimById(id) {
  return claims.find((c) => c.id === id || c.shortCode.toLowerCase() === String(id).toLowerCase());
}

/**
 * Creates a new claim or updates an existing pending claim for deduplicated item types
 * (coupons, dates, vault passes).
 */
export function createOrUpdateClaim({
  type = 'coupon',
  itemId = '',
  title = '',
  description = '',
  herName = 'Vanshika',
  herNote = '',
}) {
  const cleanType = TYPE_PREFIX[type] ? type : 'coupon';
  const cleanItemId = String(itemId || title || Date.now()).trim();
  const cleanNote = String(herNote || '').trim();
  const now = new Date().toISOString();

  // Deduplicate coupons, dates, and vault unlocks by (type, itemId)
  const existing =
    cleanType !== 'wish'
      ? claims.find((c) => c.type === cleanType && c.itemId === cleanItemId)
      : null;

  if (existing) {
    const noteChanged = cleanNote && cleanNote !== existing.herNote;
    if (noteChanged && existing.status === 'pending') {
      existing.herNote = cleanNote;
      existing.updatedAt = now;
      saveClaimsToDisk();
      broadcastEvent('claim:updated', existing);
      return { claim: existing, isNew: false, shouldNotify: true };
    }
    return { claim: existing, isNew: false, shouldNotify: false };
  }

  const claim = {
    id: `claim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    shortCode: nextShortCode(cleanType),
    type: cleanType,
    itemId: cleanItemId,
    title: String(title || cleanItemId).trim(),
    description: String(description || '').trim(),
    herName: String(herName || 'Vanshika').trim(),
    herNote: cleanNote,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    waMessageId: null,
    waNotifiedAt: null,
    confirmation: null,
    comments: [],
  };

  claims.unshift(claim);
  saveClaimsToDisk();
  broadcastEvent('claim:created', claim);
  return { claim, isNew: true, shouldNotify: true };
}

export function markClaimWaNotified(claimId, waMessageId) {
  const claim = claims.find((c) => c.id === claimId);
  if (!claim) return null;
  claim.waMessageId = waMessageId || claim.waMessageId;
  claim.waNotifiedAt = new Date().toISOString();
  saveClaimsToDisk();
  broadcastEvent('claim:updated', claim);
  return claim;
}

/**
 * Resolves which claim a WhatsApp reply belongs to:
 * 1) Exact quoted/replied WhatsApp message ID
 * 2) Explicit shortCode tag like "#C1" or "C1:"
 * 3) Optional fallback to the most recent pending (or any) claim
 */
export function resolveClaimForReply({ quotedWaMessageId, text, allowLatestFallback }) {
  if (quotedWaMessageId) {
    const byQuote = claims.find((c) => c.waMessageId === quotedWaMessageId);
    if (byQuote) {
      return { claim: byQuote, cleanMessage: text.trim() };
    }
  }

  const raw = String(text || '').trim();
  const codeMatch = raw.match(/(?:^|\s)#?([CDWV]\d+)\b[:\s-]*(.*)$/is);
  if (codeMatch) {
    const code = codeMatch[1].toUpperCase();
    const byCode = claims.find((c) => c.shortCode.toUpperCase() === code);
    if (byCode) {
      const stripped = raw.replace(new RegExp(`^\\s*(?:confirm|reply|yes|ok)?\\s*#?${code}[:\\s-]*`, 'i'), '').trim();
      return { claim: byCode, cleanMessage: stripped || 'Confirmed! ♥' };
    }
  }

  // Explicit command prefixes in self-chat or anywhere: "confirm: ...", "yes: ...", "reply: ..."
  const explicitPrefix = raw.match(/^(?:confirm|confirmed|reply|yes|ok)\s*[:-]\s*(.+)$/is);
  if (explicitPrefix) {
    const target = claims.find((c) => c.status === 'pending') || claims[0] || null;
    if (target) {
      return { claim: target, cleanMessage: explicitPrefix[1].trim() };
    }
  }

  if (allowLatestFallback) {
    const target = claims.find((c) => c.status === 'pending') || claims[0] || null;
    if (target) {
      return { claim: target, cleanMessage: raw };
    }
  }

  return null;
}

export function addClaimComment(claimId, { text = '', author = 'Vanshika' } = {}) {
  const claim = getClaimById(claimId);
  if (!claim) return null;

  const cleanText = String(text || '').trim().slice(0, 240);
  if (!cleanText) return null;

  if (!Array.isArray(claim.comments)) {
    claim.comments = [];
  }

  const now = new Date().toISOString();
  const comment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    author: String(author || claim.herName || 'Vanshika').trim(),
    text: cleanText,
    createdAt: now,
  };

  claim.comments.push(comment);
  claim.updatedAt = now;
  saveClaimsToDisk();
  broadcastEvent('claim:updated', claim);
  return { claim, comment };
}

export function confirmClaim(claimId, { message, source = 'whatsapp', senderName = 'Papad' }) {
  const claim = getClaimById(claimId);
  if (!claim) return null;

  const now = new Date().toISOString();
  claim.status = 'confirmed';
  claim.updatedAt = now;
  claim.confirmation = {
    message: String(message || 'Confirmed! ♥').trim(),
    confirmedAt: now,
    source,
    senderName: String(senderName || 'Papad').trim(),
  };

  saveClaimsToDisk();
  broadcastEvent('claim:confirmed', claim);
  return claim;
}
