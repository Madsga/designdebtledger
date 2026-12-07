import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Count } from './Count';

export interface TabDef<T extends string> {
  id: T;
  label: string;
  count?: number;
  tone?: 'hot' | 'teal';
}

interface TabsProps<T extends string> {
  tabs: TabDef<T>[];
  selected: T;
  onChange: (id: T) => void;
  /** Prefix for tab and panel ids. */
  idPrefix: string;
  label: string;
}

/** ARIA tabs with roving focus: arrow keys, Home and End move between tabs. */
export function Tabs<T extends string>({ tabs, selected, onChange, idPrefix, label }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(tabs[next].id);
  };
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t, i) => {
        const on = t.id === selected;
        return (
          <button
            key={t.id}
            ref={(el) => (refs.current[i] = el)}
            className="tab"
            role="tab"
            type="button"
            id={`${idPrefix}-tab-${t.id}`}
            aria-selected={on}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
            {t.count !== undefined && <Count n={t.count} tone={t.tone} />}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ idPrefix, selected, children, className = 'col g20' }: { idPrefix: string; selected: string; children: ReactNode; className?: string }) {
  return (
    <div role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${selected}`} className={className}>
      {children}
    </div>
  );
}
