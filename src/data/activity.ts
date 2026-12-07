import type { Activity } from './types';

/** "Latest on these items" on the planning summary. */
export const planningActivity: Activity[] = [
  { id: 'a-1', personId: 'kofi', parts: [{ b: 'Kofi Owusu' }, ' added 3 support tickets to ', { b: 'Error messages that don’t say how to fix the problem' }], when: '35m ago' },
  { id: 'a-2', personId: 'ana', parts: [{ b: 'Ana Sato' }, ' picked ', { b: 'Two different date pickers' }, ' for Q1 2027'], when: '2h ago' },
  { id: 'a-3', personId: 'rosa', parts: [{ b: 'Rosa Berg' }, ' updated the drop-off number on ', { b: 'Bulk actions hidden behind a right-click' }], when: 'yesterday' },
];

/** "Recent activity" when nothing is ranked yet. */
export const firstUseActivity: Activity[] = [
  { id: 'a-4', personId: 'priya', parts: [{ b: 'Priya Nair' }, ' logged ', { b: 'Error messages that don’t say how to fix the problem' }], when: 'today' },
  { id: 'a-5', personId: 'kofi', parts: [{ b: 'Kofi Owusu' }, ' linked 6 support tickets'], when: 'today' },
  { id: 'a-6', personId: 'ingrid', parts: [{ b: 'Ingrid Holm' }, ' invited Ana Sato to the workspace'], when: 'yesterday' },
];

/** "This week" next to the impact/effort chart. */
export const weekActivity: Activity[] = [
  { id: 'a-7', personId: 'kofi', parts: [{ b: 'Kofi Owusu' }, ' added 3 tickets to ', { b: 'Error messages…' }], when: '35m ago' },
  { id: 'a-8', personId: 'mei', parts: [{ b: 'Mei Lindqvist' }, ' moved ', { b: 'Button labels…' }, ' to In progress'], when: 'today' },
  { id: 'a-9', personId: 'jonah', parts: [{ b: 'Jonah Feld' }, ' logged ', { b: 'Customer search ignores company names' }], when: 'today' },
  { id: 'a-10', personId: 'ana', parts: [{ b: 'Ana Sato' }, ' picked ', { b: 'Two different date pickers' }, ' for Q1'], when: '2d ago' },
];
