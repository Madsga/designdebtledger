import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

type Announce = (message: string) => void;
const ToastCtx = createContext<Announce>(() => {});
const AnnounceCtx = createContext<Announce>(() => {});

/** Visible confirmation that is also a polite live region. */
export const useToast = () => useContext(ToastCtx);
/** Screen-reader-only polite announcement (e.g. selection totals changed). */
export const useAnnounce = () => useContext(AnnounceCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [said, setSaid] = useState('');
  const timer = useRef<number>();
  const n = useRef(0);

  const show = useCallback<Announce>((text) => {
    n.current += 1;
    setToast({ id: n.current, text });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const announce = useCallback<Announce>((text) => {
    // Clear first so repeating the same words is announced again.
    setSaid('');
    window.setTimeout(() => setSaid(text), 60);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastCtx.Provider value={show}>
      <AnnounceCtx.Provider value={announce}>
        {children}
        <div className="toast-region" role="status" aria-live="polite">
          {toast && (
            <div className="toast" key={toast.id}>
              <Icon name="check" strokeWidth={2.2} />
              {toast.text}
            </div>
          )}
        </div>
        <div className="sr" role="status" aria-live="polite">
          {said}
        </div>
      </AnnounceCtx.Provider>
    </ToastCtx.Provider>
  );
}
