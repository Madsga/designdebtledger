/**
 * Fake API over the typed fixtures. Every call resolves after ~400 ms so loading and
 * error states are real. A dev-only `?state=` query param picks which designed state
 * the data represents: empty, few, error, loading, noresults (see README).
 */
import { firstUseActivity, planningActivity, weekActivity } from './data/activity';
import { comments as commentFixtures, evidence as evidenceFixtures, evidenceBreakdown } from './data/evidence';
import { fixes as fixFixtures, paidTotals } from './data/fixes';
import { items as itemFixtures, workspaceTotals } from './data/items';
import type { Activity, Comment, DebtItem, Effort, Evidence, EvidenceType, Fix, Impact, Status } from './data/types';
import { rankItems, type RankedItem } from './lib/rank';

export type DevState = 'full' | 'few' | 'empty' | 'error' | 'loading' | 'noresults';
export const DEV_STATES: DevState[] = ['full', 'few', 'empty', 'error', 'loading', 'noresults'];

export function parseState(raw: string | null): DevState {
  return DEV_STATES.includes(raw as DevState) ? (raw as DevState) : 'full';
}

const DELAY = 400;
const wait = <T>(value: T, ms = DELAY) => new Promise<T>((res) => setTimeout(() => res(value), ms));
const never = <T>() => new Promise<T>(() => {});
const clone = <T>(v: T): T => structuredClone(v);

/* ---------- in-memory store (resets on reload) ---------- */
/** Fixed items behind the Paid down cards, so "View item" opens something real. */
const fixedItems: DebtItem[] = fixFixtures.map((f) => ({
  id: f.itemId,
  title: f.title,
  shortTitle: f.title,
  area: f.area,
  impact: null,
  effort: null,
  status: 'fixed',
  pickedFor: null,
  ownerId: f.shippedByIds[0],
  peopleIds: f.shippedByIds,
  tickets: null,
  hoursLost: 0,
  revenueAtRisk: 0,
  costToday: { value: f.results[1].value, note: f.results[1].note },
  cost: [],
  unlocks: '',
  thumbs: [],
  evidenceCount: 0,
  commentCount: f.commentCount,
  updated: f.fixedMonth,
  updatedMinutes: 0,
  problem: `${f.before.replace('Before · ', '')}. ${f.whatChanged}`,
  screenshots: [{ caption: f.before, outlineTop: 150 }],
  logged: f.fixedMonth,
}));

const store = {
  items: [...clone(itemFixtures), ...fixedItems],
  evidence: clone(evidenceFixtures),
  comments: clone(commentFixtures),
  breakdown: clone(evidenceBreakdown),
  fixes: clone(fixFixtures),
  kudosGiven: new Set<string>(),
  nextId: 100,
};

const PLANNING_SAMPLE = ['DD-027', 'DD-031', 'DD-019', 'DD-036', 'DD-041', 'DD-044', 'DD-054'];

/** The item set behind each planning state. "few" and "empty" are the 7 items of a younger workspace. */
function planningDataset(state: DevState): DebtItem[] {
  if (state === 'few' || state === 'empty') {
    const keepRanked = state === 'few' ? ['DD-027', 'DD-031'] : [];
    return PLANNING_SAMPLE.map((id) => store.items.find((i) => i.id === id)!)
      .map((i) =>
        keepRanked.includes(i.id)
          ? clone(i)
          : { ...clone(i), impact: null, effort: null, status: 'logged' as Status, pickedFor: null },
      );
  }
  return clone(store.items);
}

/* ---------- planning ---------- */
export interface PlanningData {
  state: 'full' | 'few' | 'empty';
  ranked: RankedItem[];
  rankedCount: number;
  waiting: RankedItem[];
  closestToReady: RankedItem[];
  loggedCount: number;
  activity: Activity[];
  ticketTrend: string | null;
  allTicketsPerQtr: number;
}

export function getPlanning(state: DevState): Promise<PlanningData> {
  if (state === 'loading') return never();
  const s = state === 'few' || state === 'empty' ? state : 'full';
  const all = rankItems(planningDataset(s));
  const ranked = all.filter((i) => i.rank !== null);
  const unranked = all.filter((i) => i.rank === null);
  return wait({
    state: s,
    ranked: ranked.slice(0, 5),
    rankedCount: s === 'full' ? workspaceTotals.ranked : ranked.length,
    waiting: unranked,
    closestToReady: [...unranked].sort((a, b) => b.evidenceCount - a.evidenceCount).slice(0, 3),
    loggedCount: all.length,
    activity: s === 'empty' ? firstUseActivity : planningActivity,
    ticketTrend: s === 'full' ? workspaceTotals.ticketTrend : null,
    allTicketsPerQtr: workspaceTotals.allTicketsPerQtr,
  });
}

/** Commits picked items to the quarter plan. */
export function savePlan(pickedIds: string[], quarter: string): Promise<void> {
  for (const item of store.items) {
    if (pickedIds.includes(item.id)) item.pickedFor = quarter;
    else if (item.pickedFor === quarter) item.pickedFor = null;
  }
  return wait(undefined, 250);
}

/* ---------- prioritised list ---------- */
export interface ListData {
  items: RankedItem[];
  totals: typeof workspaceTotals;
  activity: Activity[];
}

export function listItems(state: DevState): Promise<ListData> {
  if (state === 'loading') return never();
  const items = state === 'empty' ? [] : rankItems(store.items);
  return wait({ items, totals: clone(workspaceTotals), activity: weekActivity });
}

/* ---------- debt item ---------- */
export interface ItemData {
  item: RankedItem;
  comments: Comment[];
}

export function getItem(id: string, state: DevState): Promise<ItemData | null> {
  if (state === 'loading') return never();
  const raw = store.items.find((i) => i.id === id);
  if (!raw) return wait(null);
  const ranked = rankItems(store.items).find((i) => i.id === id) ?? { ...clone(raw), rank: null };
  return wait({ item: ranked, comments: clone(store.comments.filter((c) => c.itemId === id)) });
}

export interface EvidenceData {
  rows: Evidence[];
  total: number;
  breakdown: Record<EvidenceType, number>;
}

/** With `?state=error` the first attempt fails; "Try again" (attempt 1+) succeeds, to show recovery. */
export function getEvidence(itemId: string, state: DevState, attempt = 0): Promise<EvidenceData> {
  if (state === 'error' && attempt === 0) {
    return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), DELAY));
  }
  const item = store.items.find((i) => i.id === itemId);
  const rows = store.evidence.filter((e) => e.itemId === itemId);
  const breakdown = store.breakdown[itemId] ?? countTypes(rows);
  return wait({ rows: clone(rows), total: item?.evidenceCount ?? rows.length, breakdown: { ...breakdown } });
}

function countTypes(rows: Evidence[]): Record<EvidenceType, number> {
  return {
    ticket: rows.filter((r) => r.type === 'ticket').length,
    analytics: rows.filter((r) => r.type === 'analytics').length,
    quote: rows.filter((r) => r.type === 'quote').length,
  };
}

export function addEvidence(input: Omit<Evidence, 'id'>): Promise<Evidence> {
  const ev: Evidence = { ...input, id: `ev-${store.nextId++}` };
  store.evidence.unshift(ev);
  const item = store.items.find((i) => i.id === input.itemId);
  if (item) item.evidenceCount += 1;
  const b = store.breakdown[input.itemId];
  if (b) b[input.type] += 1;
  return wait(clone(ev), 250);
}

export function addComment(itemId: string, authorId: string, text: string): Promise<Comment> {
  const c: Comment = { id: `c-${store.nextId++}`, itemId, authorId, text, when: 'just now' };
  store.comments.push(c);
  const item = store.items.find((i) => i.id === itemId);
  if (item) item.commentCount += 1;
  return wait(clone(c), 200);
}

export interface ItemPatch {
  title?: string;
  problem?: string;
  impact?: Impact | null;
  effort?: Effort | null;
  status?: Status;
  ownerId?: string;
}

export function updateItem(id: string, patch: ItemPatch): Promise<void> {
  const item = store.items.find((i) => i.id === id);
  if (item) {
    Object.assign(item, patch, { updated: 'just now', updatedMinutes: 0, lastUpdated: 'just now' });
    if (patch.status === 'planned' && !item.pickedFor) item.pickedFor = 'Q1 2027';
  }
  return wait(undefined, 200);
}

export function createItem(input: { title: string; area: string; problem: string; ownerId: string }): Promise<string> {
  const id = `DD-${String(55 + store.nextId++ - 100).padStart(3, '0')}`;
  store.items.push({
    id,
    title: input.title,
    shortTitle: input.title,
    area: input.area,
    impact: null,
    effort: null,
    status: 'logged',
    pickedFor: null,
    ownerId: input.ownerId,
    peopleIds: [input.ownerId],
    tickets: null,
    hoursLost: 0,
    revenueAtRisk: 0,
    costToday: { value: 'Not measured yet', note: 'needs evidence' },
    cost: [],
    unlocks: '',
    thumbs: [],
    evidenceCount: 0,
    commentCount: 0,
    updated: 'just now',
    updatedMinutes: 0,
    problem: input.problem,
    places: [],
    logged: 'Today',
  });
  return wait(id, 250);
}

/* ---------- paid down ---------- */
export interface PaidData {
  fixes: Array<Fix & { kudosGiven: boolean }>;
  totals: typeof paidTotals;
  comingUp: RankedItem[];
}

export function listFixes(state: DevState): Promise<PaidData> {
  if (state === 'loading') return never();
  const fixes = state === 'empty' ? [] : store.fixes.map((f) => ({ ...clone(f), kudosGiven: store.kudosGiven.has(f.id) }));
  const comingUp = rankItems(store.items).filter((i) => i.pickedFor);
  return wait({ fixes, totals: clone(paidTotals), comingUp });
}

export function toggleKudos(fixId: string): Promise<{ kudos: number; given: boolean }> {
  const fix = store.fixes.find((f) => f.id === fixId)!;
  const given = !store.kudosGiven.has(fixId);
  if (given) store.kudosGiven.add(fixId);
  else store.kudosGiven.delete(fixId);
  fix.kudos += given ? 1 : -1;
  return wait({ kudos: fix.kudos, given }, 150);
}

/* ---------- sidebar ---------- */
/** Sidebar counts are synchronous so the shell never flickers. They follow the designed state. */
export function sidebarCounts(pathname: string, state: DevState): { list: number; paid: number } {
  const youngWorkspace = pathname.startsWith('/planning') && (state === 'few' || state === 'empty');
  const list = pathname.startsWith('/list') && state === 'empty'
    ? 0
    : youngWorkspace
      ? 7
      : workspaceTotals.open + store.items.filter((i) => i.status !== 'fixed' && !itemFixtures.some((f) => f.id === i.id)).length;
  const paid = state === 'empty' && (pathname.startsWith('/paid') || pathname.startsWith('/list') || pathname.startsWith('/planning'))
    ? 0
    : paidTotals.fixed;
  return { list, paid };
}

