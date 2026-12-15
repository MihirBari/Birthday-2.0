export function resolveApiBaseUrl(configBaseUrl) {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const raw = envUrl || configBaseUrl || '';
  return String(raw).replace(/\/+$/, '');
}

export async function fetchClaims(baseUrl = '') {
  const res = await fetch(`${baseUrl}/api/claims`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function submitClaim(baseUrl = '', payload) {
  const res = await fetch(`${baseUrl}/api/claims`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    keepalive: true,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function addClaimComment(baseUrl = '', claimId, { text, author }) {
  const res = await fetch(`${baseUrl}/api/claims/${encodeURIComponent(claimId)}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ text, author }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function subscribeClaimsStream(baseUrl = '', handlers = {}) {
  if (typeof EventSource === 'undefined') return () => {};

  const es = new EventSource(`${baseUrl}/api/claims/stream`);
  const safeParse = (raw) => {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  es.addEventListener('snapshot', (e) => {
    const data = safeParse(e.data);
    if (data?.claims) handlers.onSnapshot?.(data.claims);
  });

  es.addEventListener('claim:created', (e) => {
    const claim = safeParse(e.data);
    if (claim) handlers.onUpsert?.(claim, 'created');
  });

  es.addEventListener('claim:updated', (e) => {
    const claim = safeParse(e.data);
    if (claim) handlers.onUpsert?.(claim, 'updated');
  });

  es.addEventListener('claim:confirmed', (e) => {
    const claim = safeParse(e.data);
    if (claim) handlers.onConfirmed?.(claim);
  });

  return () => {
    es.close();
  };
}
