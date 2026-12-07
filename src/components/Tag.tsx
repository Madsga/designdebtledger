import type { ReactNode } from 'react';
import type { DebtItem, Effort, Impact, Tint } from '../data/types';
import { areaTint, impactTint, impactWord, statusDisplay } from '../lib/format';

/** Tags always carry a word, so status is never shown by colour alone. */
export function Tag({ tint = 'slate', children }: { tint?: Tint; children: ReactNode }) {
  return <span className={`tag c-${tint}`}>{children}</span>;
}

export function Tags({ children }: { children: ReactNode }) {
  return <div className="tags">{children}</div>;
}

export function AreaTag({ area }: { area: string }) {
  return <Tag tint={areaTint(area)}>{area}</Tag>;
}

/** "High impact", or just "High" in the table. */
export function ImpactTag({ impact, short = false }: { impact: Impact; short?: boolean }) {
  return <Tag tint={impactTint[impact]}>{short ? impactWord[impact] : `${impactWord[impact]} impact`}</Tag>;
}

export function EffortTag({ effort }: { effort: Effort }) {
  return (
    <Tag tint="slate">
      <span className="sr">Effort </span>
      {effort}
    </Tag>
  );
}

export function StatusTag({ item }: { item: Pick<DebtItem, 'status' | 'pickedFor'> }) {
  const { label, tint } = statusDisplay(item);
  return <Tag tint={tint}>{label}</Tag>;
}
