export type Status = 'logged' | 'ranked' | 'planned' | 'in_progress' | 'fixed';
export type Impact = 'high' | 'medium' | 'low';
export type Effort = 'S' | 'M' | 'L';
/** Tinted colour pairs from v5.css (`c-*` classes). */
export type Tint = 'teal' | 'violet' | 'blue' | 'amber' | 'pink' | 'green' | 'slate' | 'coral';
export type ThumbKind = 'dark' | 'lt' | 'pk' | 'am';
export type EvidenceType = 'ticket' | 'analytics' | 'quote';

export interface Person {
  id: string;
  name: string;
  initials: string;
  role: string;
  tint: Tint;
  /** Status line in the sidebar team list. */
  presence?: string;
  online?: boolean;
}

export interface Metric {
  label: string;
  value: string;
  note: string;
}

export interface Screenshot {
  caption: string;
  light?: boolean;
  /** Top offset (px) of the outlined problem area inside the 200px placeholder. */
  outlineTop: number;
}

export interface Place {
  name: string;
  reach: string | null;
}

export interface DebtItem {
  id: string;
  title: string;
  /** Short title used in the picked panel and menus. */
  shortTitle: string;
  area: string;
  impact: Impact | null;
  effort: Effort | null;
  status: Status;
  /** Set when the item is picked for a quarter's plan. */
  pickedFor: string | null;
  ownerId: string;
  /** Everyone involved, owner first. */
  peopleIds: string[];
  /** Support tickets per quarter (null = not measured yet). */
  tickets: number | null;
  /** User time lost, hours per month, for totals. */
  hoursLost: number;
  /** Revenue at risk in euros per quarter, for totals. */
  revenueAtRisk: number;
  /** Cost today, as shown in the table. */
  costToday: { value: string; note: string };
  /** Three cost metrics, as shown on the planning card. */
  cost: Metric[];
  unlocks: string;
  thumbs: ThumbKind[];
  evidenceCount: number;
  commentCount: number;
  updated: string;
  /** Minutes since last update, for sorting. */
  updatedMinutes: number;
  problem?: string;
  screenshots?: Screenshot[];
  places?: Place[];
  placesSummary?: string;
  logged?: string;
  lastUpdated?: string;
  /** Hint shown in the empty evidence state. */
  evidenceTip?: string;
}

export interface Evidence {
  id: string;
  itemId: string;
  type: EvidenceType;
  source: string;
  excerpt: string;
  link: string;
  addedById: string;
}

export interface Comment {
  id: string;
  itemId: string;
  authorId: string;
  when: string;
  text: string;
}

/** One line in an activity feed. `parts` alternate plain text and bold names. */
export interface Activity {
  id: string;
  personId: string;
  parts: Array<string | { b: string }>;
  when: string;
}

export interface Fix {
  id: string;
  itemId: string;
  title: string;
  area: string;
  fixedMonth: string;
  /** ISO month, for period filters and grouping. */
  fixedOn: string;
  quarter: string;
  release: string;
  before: string;
  after: string;
  whatChanged: string;
  results: [Metric, Metric];
  shippedByIds: string[];
  kudos: number;
  commentCount: number;
}
