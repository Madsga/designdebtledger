import type { DebtItem } from '../../data/types';
import { weeksFor } from '../../lib/rank';

/** Sums used by the KPI tiles and the picked panel. */
export function planTotals(items: DebtItem[]) {
  return {
    tickets: items.reduce((s, i) => s + (i.tickets ?? 0), 0),
    hours: items.reduce((s, i) => s + i.hoursLost, 0),
    revenue: items.reduce((s, i) => s + i.revenueAtRisk, 0),
    weeks: weeksFor(items),
  };
}
