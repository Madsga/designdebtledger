import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export type MenuItem =
  | { label: string; onSelect: () => void; to?: never; current?: boolean }
  | { label: string; to: string; onSelect?: () => void; current?: boolean };

interface MenuProps {
  /** Renders the trigger. Spread the props onto a <button>. */
  trigger: (props: {
    'aria-haspopup': 'menu';
    'aria-expanded': boolean;
    'aria-controls': string;
    onClick: () => void;
    onKeyDown: (e: KeyboardEvent) => void;
    ref: (el: HTMLButtonElement | null) => void;
  }) => ReactNode;
  items: MenuItem[];
  label: string;
  placement?: 'down' | 'up';
  align?: 'right' | 'left';
  heading?: string;
}

/** Menu button: arrow keys move, Esc closes and returns focus, Tab closes. */
export function Menu({ trigger, items, label, placement = 'down', align = 'right', heading }: MenuProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const btn = useRef<HTMLButtonElement | null>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const itemsRef = useRef<Array<HTMLElement | null>>([]);
  const focusFirst = useRef<'first' | 'last'>('first');

  useEffect(() => {
    if (!open) return;
    const els = itemsRef.current.filter(Boolean) as HTMLElement[];
    (focusFirst.current === 'first' ? els[0] : els[els.length - 1])?.focus();
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusFirst.current = e.key === 'ArrowDown' ? 'first' : 'last';
      setOpen(true);
    }
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const els = itemsRef.current.filter(Boolean) as HTMLElement[];
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      els[(i + 1) % els.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      els[(i - 1 + els.length) % els.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      els[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      els[els.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <span className="menu-wrap" ref={wrap}>
      {trigger({
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': id,
        onClick: () => {
          focusFirst.current = 'first';
          setOpen((o) => !o);
        },
        onKeyDown: onTriggerKey,
        ref: (el) => (btn.current = el),
      })}
      {open && (
        <div className={`menu${placement === 'up' ? ' up' : ''}${align === 'left' ? ' left' : ''}`} role="menu" id={id} aria-label={label} onKeyDown={onMenuKey}>
          {heading && <p className="ov menu-label" role="presentation">{heading}</p>}
          {items.map((it, i) =>
            it.to ? (
              <Link
                key={it.label}
                to={it.to}
                role="menuitem"
                tabIndex={-1}
                aria-current={it.current || undefined}
                ref={(el) => (itemsRef.current[i] = el)}
                onClick={() => {
                  it.onSelect?.();
                  close(false);
                }}
              >
                {it.label}
              </Link>
            ) : (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                ref={(el) => (itemsRef.current[i] = el)}
                onClick={() => {
                  close();
                  it.onSelect?.();
                }}
              >
                {it.label}
              </button>
            ),
          )}
        </div>
      )}
    </span>
  );
}
