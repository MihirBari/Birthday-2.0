import { useCallback, useEffect, useState } from 'react';

const VALID_ROUTES = new Set(['/', '/memories', '/celebrate', '/vault']);

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  return VALID_ROUTES.has(normalized) ? normalized : '/';
}

/**
 * Lightweight hash-based router (`#/`, `#/memories`, `#/celebrate`, `#/vault`)
 * so each experience has a clean, uncluttered dedicated page without static-host 404 issues.
 */
export function useHashRoute() {
  const [route, setRoute] = useState(parseHashRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target) => {
    const next = VALID_ROUTES.has(target) ? target : '/';
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    } else {
      setRoute(next);
    }
  }, []);

  return { route, navigate };
}
