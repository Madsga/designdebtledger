import { useCallback, useEffect, useRef, useState } from 'react';

interface AsyncState<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
  /** True only once loading has taken longer than `skeletonAfter` ms, so fast loads never flash. */
  showSkeleton: boolean;
  reload: () => void;
  setData: (update: (prev: T | undefined) => T | undefined) => void;
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[], skeletonAfter = 300): AsyncState<T> {
  const [data, setDataState] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError(undefined);
    setShowSkeleton(false);
    const timer = window.setTimeout(() => live && setShowSkeleton(true), skeletonAfter);
    fnRef.current().then(
      (v) => {
        if (!live) return;
        setDataState(v);
        setLoading(false);
        setShowSkeleton(false);
        window.clearTimeout(timer);
      },
      (e: unknown) => {
        if (!live) return;
        setError(e instanceof Error ? e : new Error(String(e)));
        setLoading(false);
        setShowSkeleton(false);
        window.clearTimeout(timer);
      },
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, skeletonAfter]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((update: (prev: T | undefined) => T | undefined) => setDataState(update), []);
  return { data, error, loading, showSkeleton, reload, setData };
}
