import type { DebtItem, Effort, Impact, Status, Tint } from '../data/types';
import { areaTints } from '../data/items';
import { EFFORT_WEEKS } from './rank';

export const impactTint: Record<Impact, Tint> = { high: 'coral', medium: 'amber', low: 'slate' };
export const impactWord: Record<Impact, string> = { high: 'High', medium: 'Medium', low: 'Low' };
export const effortWord: Record<Effort, string> = { S: 'Small', M: 'Medium', L: 'Large' };

export const statusOrder: Status[] = ['logged', 'ranked', 'planned', 'in_progress', 'fixed'];
export const statusWord: Record<Status, string> = {
  logged: 'Logged',
  ranked: 'Ranked',
  planned: 'Planned',
  in_progress: 'In progress',
  fixed: 'Fixed',
};
const statusTintMap: Record<Status, Tint> = {
  logged: 'slate',
  ranked: 'teal',
  planned: 'green',
  in_progress: 'amber',
  fixed: 'green',
};

/** What the Status column shows. A ranked or planned item picked for a quarter reads "Planned Q1". */
export function statusDisplay(item: Pick<DebtItem, 'status' | 'pickedFor'>): { label: string; tint: Tint } {
  if (item.pickedFor && (item.status === 'ranked' || item.status === 'planned')) {
    return { label: `Planned ${item.pickedFor.split(' ')[0]}`, tint: 'green' };
  }
  return { label: statusWord[item.status], tint: statusTintMap[item.status] };
}

export function areaTint(area: string): Tint {
  return areaTints[area] ?? 'slate';
}

export function weeksLabel(w: number): string {
  return w === 1 ? '~1 wk' : `~${w} wks`;
}

/** "Effort S · ~1 wk" */
export function effortChip(effort: Effort): string {
  return `Effort ${effort} · ${weeksLabel(EFFORT_WEEKS[effort])}`;
}

/** "M · ~3 sprint-weeks" */
export function effortLong(effort: Effort): string {
  const w = EFFORT_WEEKS[effort];
  return `${effort} · ~${w} sprint-week${w === 1 ? '' : 's'}`;
}

/** "2 Small · 2 Medium · 1 Large" */
export function effortMix(efforts: Effort[]): string {
  return (['S', 'M', 'L'] as Effort[])
    .map((e) => [e, efforts.filter((x) => x === e).length] as const)
    .filter(([, n]) => n > 0)
    .map(([e, n]) => `${n} ${effortWord[e]}`)
    .join(' · ');
}

export function euroK(n: number): string {
  return `€${Math.round(n / 1000)}k`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}
