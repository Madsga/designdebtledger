import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';

interface DialogProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  /** Element to focus first; defaults to the first field. */
  initialFocus?: string;
  onSubmit?: () => void;
}

export const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog. Traps focus, closes on Esc or scrim click, and returns focus to the
 * element that opened it.
 */
export function Dialog({ title, description, onClose, children, footer, initialFocus, onSubmit }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const opener = useRef<Element | null>(document.activeElement);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const el = ref.current!;
    const first = initialFocus ? el.querySelector<HTMLElement>(initialFocus) : el.querySelector<HTMLElement>('input,select,textarea');
    (first ?? el.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const back = opener.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      if (back instanceof HTMLElement && document.contains(back)) back.focus();
    };
  }, [initialFocus]);

  // Document-level so Esc and the Tab trap still work if focus has drifted out of the dialog.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !ref.current) return;
      const els = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (els.length === 0) return;
      const first = els[0];
      const last = els[els.length - 1];
      const inside = ref.current.contains(document.activeElement);
      if (!inside) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return createPortal(
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div
          ref={ref}
          className="dialog-wrap"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
        >
          <form
            className="dialog"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit?.();
            }}
          >
            <div className="dialog-head">
              <div className="col g4">
                <h2 id={titleId}>{title}</h2>
                {description && (
                  <p id={descId} className="small muted">
                    {description}
                  </p>
                )}
              </div>
              <Button
                variant="icon"
                icon="close"
                aria-label="Close dialog"
                aria-keyshortcuts="Escape"
                tip={
                  <>
                    Close dialog <kbd className="kbd">Esc</kbd>
                  </>
                }
                onClick={onClose}
              />
            </div>
            {children}
            <div className="dialog-foot">{footer}</div>
          </form>
        </div>
    </div>,
    document.getElementById('portal-root') ?? document.body,
  );
}
