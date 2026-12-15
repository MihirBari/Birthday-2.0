/**
 * Optional fire-and-forget webhook notification when she sends a birthday wish
 * or claims a birthday coupon. No-ops cleanly if `webhookUrl` is unset.
 */
export function notifySender({ webhookUrl, event, payload }) {
  if (!webhookUrl) return;
  try {
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        event,
        timestamp: new Date().toISOString(),
        ...payload,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore invalid URL or network blocks so UI is never disrupted
  }
}
