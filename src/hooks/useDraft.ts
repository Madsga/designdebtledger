import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'ddl-draft:';

function read<T>(key: string): T | undefined {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Form state that survives a refresh, a closed tab or an accidental close.
 * Saves to localStorage as the user types and restores on return.
 * Call `clear()` after a successful submit; `discard()` resets to `initial`.
 */
export function useDraft<T>(key: string, initial: T) {
  const initialRef = useRef(initial);
  const [restored, setRestored] = useState(() => read<T>(key) !== undefined);
  const [value, setValue] = useState<T>(() => read<T>(key) ?? initial);
  const dirty = useRef(false);

  useEffect(() => {
    if (!dirty.current) return;
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: the form still works, it just isn't kept */
    }
  }, [key, value]);

  const set = useCallback((update: T | ((prev: T) => T)) => {
    dirty.current = true;
    setValue(update);
  }, []);

  const clear = useCallback(() => {
    dirty.current = false;
    window.localStorage.removeItem(PREFIX + key);
    setRestored(false);
  }, [key]);

  const discard = useCallback(() => {
    clear();
    setValue(initialRef.current);
  }, [clear]);

  return { value, set, restored, clear, discard };
}
