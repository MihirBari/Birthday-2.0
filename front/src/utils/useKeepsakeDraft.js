import { useRef, useState } from 'react';

export function useKeepsakeDraft(key, initialDraft) {
  const [draft, setDraft] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return Object.fromEntries(Object.entries(initialDraft).map(([field, fallback]) => {
        const value = stored?.[field];
        const valid = Array.isArray(fallback)
          ? Array.isArray(value) && value.every((item) => typeof item === 'string')
          : typeof value === typeof fallback;
        return [field, valid ? value : fallback];
      }));
    } catch {
      return initialDraft;
    }
  });
  const draftRef = useRef(draft);
  const [storageError, setStorageError] = useState(false);

  const updateDraft = (update) => {
    const next = update(draftRef.current);
    draftRef.current = next;
    setDraft(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };

  return { draft, setDraft: updateDraft, storageError };
}
