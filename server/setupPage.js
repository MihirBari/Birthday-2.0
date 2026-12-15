export function renderWhatsAppSetupPage() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Birthday Universe · WhatsApp Bridge Setup</title>
    <style>
      :root {
        color-scheme: dark;
        --bg: #0b0718;
        --card: rgba(255, 255, 255, 0.06);
        --border: rgba(255, 224, 242, 0.16);
        --text: #fdf4ff;
        --muted: #cbbad9;
        --gold: #fcd34d;
        --pink: #f472b6;
        --green: #34d399;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        background: radial-gradient(circle at top, #1f113b 0%, var(--bg) 65%);
        color: var(--text);
        padding: 2rem 1rem 4rem;
      }
      .wrap {
        max-width: 860px;
        margin: 0 auto;
        display: grid;
        gap: 1.25rem;
      }
      .card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 1.1rem;
        padding: 1.35rem;
        backdrop-filter: blur(12px);
      }
      h1, h2, h3 { margin: 0 0 0.5rem; }
      p { margin: 0.25rem 0; color: var(--muted); line-height: 1.5; }
      .status-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.35rem 0.75rem;
        border-radius: 999px;
        font-size: 0.85rem;
        font-weight: 600;
        background: rgba(255, 255, 255, 0.09);
        margin-bottom: 0.75rem;
      }
      .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--gold);
      }
      .dot.connected { background: var(--green); }
      .qr-box {
        margin-top: 1rem;
        display: flex;
        flex-wrap: wrap;
        gap: 1.25rem;
        align-items: center;
      }
      .qr-box img {
        width: 240px;
        height: 240px;
        border-radius: 0.9rem;
        background: #fff;
        padding: 0.5rem;
      }
      .claim-list {
        display: grid;
        gap: 0.85rem;
        margin-top: 1rem;
      }
      .claim-item {
        padding: 1rem;
        border-radius: 0.9rem;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid var(--border);
      }
      .claim-head {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 0.5rem;
        align-items: center;
      }
      .badge {
        font-size: 0.78rem;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        border: 1px solid var(--border);
      }
      .badge.confirmed {
        color: #a7f3d0;
        border-color: rgba(52, 211, 153, 0.45);
        background: rgba(52, 211, 153, 0.14);
      }
      .badge.pending {
        color: #fde68a;
        border-color: rgba(252, 211, 77, 0.45);
        background: rgba(252, 211, 77, 0.12);
      }
      .reply-row {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.75rem;
      }
      input[type="text"] {
        flex: 1;
        padding: 0.55rem 0.75rem;
        border-radius: 0.65rem;
        border: 1px solid var(--border);
        background: rgba(0, 0, 0, 0.28);
        color: var(--text);
      }
      button {
        cursor: pointer;
        padding: 0.55rem 0.95rem;
        border-radius: 0.65rem;
        border: 1px solid rgba(244, 114, 182, 0.45);
        background: rgba(244, 114, 182, 0.22);
        color: var(--text);
        font-weight: 600;
      }
      button:hover { background: rgba(244, 114, 182, 0.35); }
      .subtle-btn {
        border-color: var(--border);
        background: rgba(255, 255, 255, 0.08);
      }
      .note { color: #fbcfe8; font-size: 0.9rem; margin-top: 0.35rem; }
      .confirmed-msg { color: #a7f3d0; font-size: 0.9rem; margin-top: 0.45rem; }
    </style>
  </head>
  <body>
    <main class="wrap">
      <section class="card">
        <div class="status-pill">
          <span id="status-dot" class="dot"></span>
          <span id="status-text">Checking WhatsApp status...</span>
        </div>
        <h1>Birthday Universe · WhatsApp Bridge</h1>
        <p>
          Scan the QR code with WhatsApp (<strong>Settings → Linked Devices → Link a Device</strong>).
          When she claims a ticket, date idea, or makes a wish, you get a WhatsApp message and any reply you send
          updates her birthday website live.
        </p>
        <div id="qr-container" class="qr-box"></div>
        <div style="margin-top: 1rem;">
          <button type="button" class="subtle-btn" onclick="relinkWhatsApp()">Reset / Relink WhatsApp</button>
        </div>
      </section>

      <section class="card">
        <h2>Claims &amp; Live Confirmations</h2>
        <p>You can reply directly from WhatsApp, or confirm any item below from this dashboard.</p>
        <div id="claims-list" class="claim-list"></div>
      </section>
    </main>

    <script>
      const statusDot = document.getElementById('status-dot');
      const statusText = document.getElementById('status-text');
      const qrContainer = document.getElementById('qr-container');
      const claimsList = document.getElementById('claims-list');
      const adminSecret = new URLSearchParams(window.location.search).get('secret') || '';

      function authHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        if (adminSecret) headers['x-admin-secret'] = adminSecret;
        return headers;
      }

      function renderStatus(wa) {
        statusDot.className = 'dot ' + (wa.status === 'connected' ? 'connected' : '');
        if (wa.status === 'connected') {
          statusText.textContent = 'Connected: ' + (wa.user?.name || wa.user?.id || 'WhatsApp') + ' (' + wa.targetMode + ')';
          qrContainer.innerHTML = '';
        } else if (wa.status === 'qr' && wa.qrDataUrl) {
          statusText.textContent = 'Waiting for QR scan in WhatsApp';
          qrContainer.innerHTML = '<img src="' + wa.qrDataUrl + '" alt="WhatsApp QR Code" /><div><p><strong>1.</strong> Open WhatsApp on your phone</p><p><strong>2.</strong> Tap Linked Devices → Link a Device</p><p><strong>3.</strong> Point your camera at this QR code</p></div>';
        } else {
          statusText.textContent = 'Status: ' + wa.status + (wa.lastError ? ' — ' + wa.lastError : '');
          qrContainer.innerHTML = '';
        }
      }

      function escapeHtml(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function renderClaims(claims) {
        if (!claims.length) {
          claimsList.innerHTML = '<p>No tickets, dates, or wishes claimed yet.</p>';
          return;
        }
        claimsList.innerHTML = claims.map((c) => {
          const confirmed = c.status === 'confirmed';
          return '<article class="claim-item">' +
            '<div class="claim-head">' +
              '<strong>[' + escapeHtml(c.shortCode) + '] ' + escapeHtml(c.title) + '</strong>' +
              '<span class="badge ' + (confirmed ? 'confirmed' : 'pending') + '">' +
                (confirmed ? 'Confirmed ♥' : 'Waiting for reply') +
              '</span>' +
            '</div>' +
            '<p>' + escapeHtml(c.type.toUpperCase()) + ' · ' + escapeHtml(c.herName) + ' · ' + new Date(c.createdAt).toLocaleString() + '</p>' +
            (c.herNote ? '<p class="note">Her note: "' + escapeHtml(c.herNote) + '"</p>' : '') +
            (confirmed && c.confirmation
              ? '<p class="confirmed-msg">Reply (' + escapeHtml(c.confirmation.source) + '): "' + escapeHtml(c.confirmation.message) + '"</p>'
              : '') +
            '<form class="reply-row" onsubmit="sendManualConfirm(event, \\'' + escapeHtml(c.id) + '\\')">' +
              '<input type="text" placeholder="Type confirmation reply (e.g. Saturday 8pm! ❤️)" required />' +
              '<button type="submit">' + (confirmed ? 'Update Reply' : 'Confirm Live') + '</button>' +
            '</form>' +
          '</article>';
        }).join('');
      }

      async function refreshAll() {
        const [waRes, claimsRes] = await Promise.all([
          fetch('/api/whatsapp/status'),
          fetch('/api/claims'),
        ]);
        const wa = await waRes.json();
        const data = await claimsRes.json();
        renderStatus(wa);
        renderClaims(data.claims || []);
      }

      window.sendManualConfirm = async (event, id) => {
        event.preventDefault();
        const input = event.target.querySelector('input');
        const message = input.value.trim();
        if (!message) return;
        const res = await fetch('/api/claims/' + encodeURIComponent(id) + '/confirm', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ message }),
        });
        if (!res.ok) {
          alert('Failed to confirm (check ADMIN_SECRET if configured).');
          return;
        }
        input.value = '';
        await refreshAll();
      };

      window.relinkWhatsApp = async () => {
        const res = await fetch('/api/whatsapp/logout', { method: 'POST', headers: authHeaders() });
        if (!res.ok) alert('Failed to reset session (check ADMIN_SECRET if configured).');
      };

      refreshAll();
      const es = new EventSource('/api/claims/stream');
      es.addEventListener('whatsapp:status', (e) => renderStatus(JSON.parse(e.data)));
      ['claim:created', 'claim:updated', 'claim:confirmed', 'snapshot'].forEach((evt) => {
        es.addEventListener(evt, () => refreshAll());
      });
    </script>
  </body>
</html>`;
}
