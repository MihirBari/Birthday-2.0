import 'dotenv/config';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import {
  addClaimComment,
  confirmClaim,
  createOrUpdateClaim,
  getClaims,
  subscribeStream,
} from './store.js';
import {
  getWhatsAppStatus,
  notifyClaimCommentOnWhatsApp,
  notifyClaimOnWhatsApp,
  resetWhatsAppSession,
  startWhatsApp,
  stopWhatsApp,
} from './whatsapp.js';
import { renderWhatsAppSetupPage } from './setupPage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONT_DIST_DIR = path.resolve(__dirname, '..', 'front', 'dist');
const ROOT_DIST_DIR = path.resolve(__dirname, '..', 'dist');
const DIST_DIR = existsSync(FRONT_DIST_DIR) ? FRONT_DIST_DIR : ROOT_DIST_DIR;
const PORT = Number(process.env.PORT || 3001);

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()) : true,
  })
);
app.use(express.json({ limit: '256kb' }));

function requireAdminIfConfigured(req, res, next) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return next();
  const provided = req.get('x-admin-secret') || req.query.secret || '';
  if (provided !== secret) {
    return res.status(401).json({ ok: false, error: 'Unauthorized: invalid admin secret' });
  }
  return next();
}

function mapLegacyEventToClaim(body = {}) {
  const { event, herName } = body;
  if (event === 'coupon_claimed') {
    return {
      type: 'coupon',
      itemId: body.couponId || body.couponTitle || 'coupon',
      title: body.couponTitle || body.couponId || 'Birthday Coupon',
      description: body.description || '',
      herName,
      herNote: body.herNote || '',
    };
  }
  if (event === 'date_claimed') {
    return {
      type: 'date',
      itemId: body.dateId || body.dateTitle || 'date',
      title: body.dateTitle || body.dateId || 'Date Night Idea',
      description: body.description || '',
      herName,
      herNote: body.herNote || '',
    };
  }
  if (event === 'vault_unlocked') {
    return {
      type: 'vault',
      itemId: body.couponCode || 'vip-vault',
      title: body.title || 'Secret Star Vault VIP Pass',
      description: body.description || '',
      herName,
      herNote: body.herNote || '',
    };
  }
  return {
    type: 'wish',
    itemId: 'birthday-wish',
    title: 'Birthday Wish',
    description: body.wish || '(Silent wish)',
    herName,
    herNote: '',
  };
}

app.get('/api/health', (_req, res) => {
  const wa = getWhatsAppStatus();
  res.json({
    ok: true,
    whatsappStatus: wa.status,
    targetMode: wa.targetMode,
    claimCount: getClaims().length,
  });
});

app.get('/api/claims', (_req, res) => {
  res.json({
    ok: true,
    claims: getClaims(),
    whatsapp: getWhatsAppStatus(),
  });
});

app.get('/api/claims/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const unsubscribe = subscribeStream(res);
  res.write(
    `event: snapshot\ndata: ${JSON.stringify({
      claims: getClaims(),
      whatsapp: getWhatsAppStatus(),
    })}\n\n`
  );

  const keepAlive = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(keepAlive);
      unsubscribe();
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    unsubscribe();
  });
});

async function handleCreateClaim(payload, res) {
  const { claim, isNew, shouldNotify } = createOrUpdateClaim(payload);
  let waResult = { sent: false, skipped: true };

  if (shouldNotify && process.env.DISABLE_WHATSAPP !== 'true') {
    waResult = await notifyClaimOnWhatsApp(claim);
  }

  return res.status(isNew ? 201 : 200).json({
    ok: true,
    isNew,
    claim,
    whatsapp: waResult,
  });
}

app.post('/api/claims', async (req, res) => {
  try {
    const { type, itemId, title, description, herName, herNote } = req.body || {};
    if (!title && !itemId) {
      return res.status(400).json({ ok: false, error: 'title or itemId is required' });
    }
    return await handleCreateClaim({ type, itemId, title, description, herName, herNote }, res);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Failed to record claim' });
  }
});

// Compatible with notifySender webhook payloads
app.post('/api/events', async (req, res) => {
  try {
    const mapped = mapLegacyEventToClaim(req.body);
    return await handleCreateClaim(mapped, res);
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Failed to handle event' });
  }
});

app.post('/api/claims/:id/comments', async (req, res) => {
  try {
    const text = String(req.body?.text || '').trim();
    if (!text) {
      return res.status(400).json({ ok: false, error: 'Comment text is required' });
    }
    const result = addClaimComment(req.params.id, {
      text,
      author: req.body?.author || 'Vanshika',
    });
    if (!result) {
      return res.status(404).json({ ok: false, error: 'Claim not found' });
    }
    if (process.env.DISABLE_WHATSAPP !== 'true') {
      await notifyClaimCommentOnWhatsApp(result.claim, result.comment);
    }
    return res.status(201).json({ ok: true, claim: result.claim, comment: result.comment });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Failed to add comment' });
  }
});

app.post('/api/claims/:id/confirm', requireAdminIfConfigured, (req, res) => {
  const message = String(req.body?.message || '').trim();
  if (!message) {
    return res.status(400).json({ ok: false, error: 'Confirmation message is required' });
  }
  const confirmed = confirmClaim(req.params.id, {
    message,
    source: 'admin',
    senderName: req.body?.senderName || process.env.SENDER_DISPLAY_NAME || 'Papad',
  });
  if (!confirmed) {
    return res.status(404).json({ ok: false, error: 'Claim not found' });
  }
  return res.json({ ok: true, claim: confirmed });
});

app.get('/api/whatsapp/status', (_req, res) => {
  res.json(getWhatsAppStatus());
});

app.post('/api/whatsapp/logout', requireAdminIfConfigured, async (_req, res) => {
  try {
    await resetWhatsAppSession();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err?.message || 'Reset failed' });
  }
});

app.get('/whatsapp-setup', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(renderWhatsAppSetupPage());
});

// Serve production Vite build when `dist/` exists
if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const server = app.listen(PORT, () => {
  console.log(`[Server] Birthday Express server listening on http://localhost:${PORT}`);
  console.log(`[Server] WhatsApp setup & live claims dashboard: http://localhost:${PORT}/whatsapp-setup`);
});

if (process.env.DISABLE_WHATSAPP !== 'true') {
  startWhatsApp().catch((err) => {
    console.error('[WhatsApp] Startup error:', err?.message || err);
  });
}

function shutdown() {
  stopWhatsApp();
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
