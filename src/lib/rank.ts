import type { DebtItem, Effort, Impact } from '../data/types';

export const IMPACT_POINTS: Record<Impact, number> = { high: 3, medium: 2, low: 1 };
export const EFFORT_POINTS: Record<Effort, number> = { S: 1, M: 2, L: 3 };
/** Rough sprint-weeks per effort size, for capacity. */
export const EFFORT_WEEKS: Record<Effort, number> = { S: 1, M: 3, L: 6 };

export type RankedItem = DebtItem & { rank: number | null };

/** score = impact points × 2 − effort points. Null until both are set. */
export function score(item: Pick<DebtItem, 'impact' | 'effort'>): number | null {
  if (!item.impact || !item.effort) return null;
  return IMPACT_POINTS[item.impact] * 2 - EFFORT_POINTS[item.effort];
}

/**
 * Ranks every open item with an impact and an effort. Higher score first; ties go to
 * the item with more support tickets. Unranked items keep their order and come last.
 */
export function rankItems(items: DebtItem[]): RankedItem[] {
  const open = items.filter((i) => i.status !== 'fixed');
  const rankable = open.filter((i) => score(i) !== null);
  const unranked = open.filter((i) => score(i) === null);
  rankable.sort((a, b) => score(b)! - score(a)! || (b.tickets ?? 0) - (a.tickets ?? 0));
  return [
    ...rankable.map((i, n) => ({ ...i, rank: n + 1 })),
    ...unranked.map((i) => ({ ...i, rank: null })),
  ];
}

export function weeksFor(items: Array<Pick<DebtItem, 'effort'>>): number {
  return items.reduce((sum, i) => sum + (i.effort ? EFFORT_WEEKS[i.effort] : 0), 0);
}
