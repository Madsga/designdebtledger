import type { DebtItem, Impact } from '../../data/types';
import { person, CURRENT_USER_ID } from '../../data/people';
import { IMPACT_POINTS, EFFORT_POINTS, type RankedItem } from '../../lib/rank';

export type SortKey = 'rank' | 'impact' | 'effort' | 'cost' | 'updated';
export type Dir = 'asc' | 'desc';
export type ListTab = 'all' | 'planned' | 'mine' | 'evidence';
export type StatusFilter = 'all' | 'logged' | 'ranked' | 'planned' | 'in_progress';

export interface ListQuery {
  q: string;
  area: string;
  status: StatusFilter;
  owner: string;
  sort: SortKey;
  dir: Dir;
  tab: ListTab;
}

export const sortLabels: Record<SortKey, string> = { rank: 'Rank', impact: 'User impact', effort: 'Effort', cost: 'Cost today', updated: 'Updated' };
/** Each column's first-click direction: the one that puts the "best" rows on top. */
export const defaultDir: Record<SortKey, Dir> = { rank: 'asc', impact: 'desc', effort: 'asc', cost: 'desc', updated: 'desc' };

export const statusFilterLabels: Record<StatusFilter, string> = {
  all: 'All open',
  logged: 'Logged',
  ranked: 'Ranked',
  planned: 'Planned Q1',
  in_progress: 'In progress',
};
const statusPhrase: Record<Exclude<StatusFilter, 'all'>, string> = {
  logged: 'is logged and waiting',
  ranked: 'is ranked and unplanned',
  planned: 'is planned for Q1',
  in_progress: 'is in progress',
};

export function readQuery(p: URLSearchParams): ListQuery {
  const sort = (p.get('sort') as SortKey) || 'rank';
  return {
    q: p.get('q') ?? '',
    area: p.get('area') ?? '',
    status: (p.get('status') as StatusFilter) || 'all',
    owner: p.get('owner') ?? '',
    sort: sortLabels[sort] ? sort : 'rank',
    dir: (p.get('dir') as Dir) || defaultDir[sortLabels[sort] ? sort : 'rank'],
    tab: (p.get('tab') as ListTab) || 'all',
  };
}

export const hasFilters = (q: ListQuery) => !!(q.q || q.area || q.owner || q.status !== 'all');

function matchesStatus(i: DebtItem, s: StatusFilter) {
  if (s === 'all') return true;
  if (s === 'planned') return !!i.pickedFor || i.status === 'planned';
  if (s === 'ranked') return i.status === 'ranked' && !i.pickedFor;
  return i.status === s;
}

export function applyFilters(items: RankedItem[], q: ListQuery): RankedItem[] {
  const text = q.q.trim().toLowerCase();
  return items.filter(
    (i) =>
      (!text || `${i.id} ${i.title} ${i.area}`.toLowerCase().includes(text)) &&
      (!q.area || i.area.split(' + ').includes(q.area) || i.area === q.area) &&
      (!q.owner || i.ownerId === q.owner) &&
      matchesStatus(i, q.status) &&
      (q.tab === 'all' ||
        (q.tab === 'planned' && !!i.pickedFor) ||
        (q.tab === 'mine' && i.ownerId === CURRENT_USER_ID) ||
        (q.tab === 'evidence' && i.evidenceCount === 0)),
  );
}

const impactValue = (i: Impact | null) => (i ? IMPACT_POINTS[i] : null);

/** Sorts by a column. Items without a value (unranked, not set) always go last. */
export function sortItems(items: RankedItem[], key: SortKey, dir: Dir): RankedItem[] {
  const val = (i: RankedItem): number | null => {
    switch (key) {
      case 'rank': return i.rank;
      case 'impact': return impactValue(i.impact);
      case 'effort': return i.effort ? EFFORT_POINTS[i.effort] : null;
      case 'cost': return i.tickets;
      // Ascending = oldest first.
      case 'updated': return -i.updatedMinutes;
    }
  };
  const sign = dir === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const va = val(a);
    const vb = val(b);
    if (va === null && vb === null) return (a.rank ?? 99) - (b.rank ?? 99);
    if (va === null) return 1;
    if (vb === null) return -1;
    return (va - vb) * sign || (a.rank ?? 99) - (b.rank ?? 99);
  });
}

/** "Nothing in Reports is planned for Q1 with Mei Lindqvist as owner." */
export function noResultsSentence(q: ListQuery): string {
  let s = 'Nothing';
  if (q.q) s += ` matching “${q.q}”`;
  if (q.area) s += ` in ${q.area}`;
  if (q.status !== 'all') s += ` ${statusPhrase[q.status]}`;
  if (q.owner) s += ` with ${person(q.owner).name} as owner`;
  if (q.tab === 'mine') s += ' is yours';
  if (q.tab === 'evidence') s += ' needs evidence';
  if (q.tab === 'planned' && q.status !== 'planned') s += ' is in the Q1 plan';
  return `${s}.`;
}

export function toCsv(rows: RankedItem[]): string {
  const head = ['Rank', 'ID', 'Item', 'Area', 'User impact', 'Effort', 'Cost today', 'Status', 'Owner', 'Comments', 'Evidence', 'Updated'];
  const esc = (v: string | number | null) => {
    const t = v === null ? '' : String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const lines = rows.map((i) =>
    [i.rank, i.id, i.title, i.area, i.impact ?? 'Not set', i.effort ?? 'Not set', i.costToday.value, i.pickedFor ? `Planned ${i.pickedFor}` : i.status, person(i.ownerId).name, i.commentCount, i.evidenceCount, i.updated]
      .map(esc)
      .join(','),
  );
  return [head.join(','), ...lines].join('\n');
}
