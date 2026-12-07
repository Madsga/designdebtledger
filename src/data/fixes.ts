import type { Fix } from './types';

/** The 4 fixes on the Paid down timeline (R5Paid). */
export const fixes: Fix[] = [
  {
    id: 'fx-1', itemId: 'DD-009', area: 'Invoices', fixedMonth: 'Nov 2026', fixedOn: '2026-11', quarter: 'Q4 2026', release: 'Release 4.18',
    title: 'Due date field hidden below the fold on the invoice form',
    before: 'Before · Invoice form with due date at the bottom',
    after: 'After · Due date next to invoice date, 14 days by default',
    whatChanged: 'Moved the due date next to the invoice date and made 14 days the default, the term most accounts already use.',
    results: [
      { label: 'Late invoices', value: '−11%', note: '6 weeks after release' },
      { label: 'Support tickets', value: '−31 / qtr', note: '“Where do I set the due date?”' },
    ],
    shippedByIds: ['jonah', 'tomas'], kudos: 12, commentCount: 4,
  },
  {
    id: 'fx-2', itemId: 'DD-006', area: 'Customers', fixedMonth: 'Oct 2026', fixedOn: '2026-10', quarter: 'Q4 2026', release: 'Release 4.16',
    title: 'Two ways to add a customer, with different required fields',
    before: 'Before · Quick-add and full form asked for different fields',
    after: 'After · One customer form, used everywhere',
    whatChanged: 'Replaced the quick-add pop-up and the full page with one shared customer form that asks for the same fields.',
    results: [
      { label: 'Duplicate customers', value: '−62%', note: 'new duplicates per month' },
      { label: 'Support tickets', value: '−24 / qtr', note: 'merging duplicates' },
    ],
    shippedByIds: ['mei', 'jonah'], kudos: 9, commentCount: 2,
  },
  {
    id: 'fx-3', itemId: 'DD-004', area: 'Invoices', fixedMonth: 'Aug 2026', fixedOn: '2026-08', quarter: 'Q3 2026', release: 'Release 4.11',
    title: 'Invoice status shown by colour alone',
    before: 'Before · Paid, overdue and draft told apart only by colour',
    after: 'After · Status tags with a word and an icon, 4.5:1 contrast',
    whatChanged: 'Status tags now carry a word and an icon as well as a colour, and every tag passes 4.5:1 contrast.',
    results: [
      { label: 'Accessibility issues', value: '9 closed', note: 'from the spring audit' },
      { label: 'Support tickets', value: '−18 / qtr', note: '“Is this invoice paid?”' },
    ],
    shippedByIds: ['ingrid', 'mei'], kudos: 15, commentCount: 6,
  },
  {
    id: 'fx-4', itemId: 'DD-002', area: 'Settings', fixedMonth: 'Jun 2026', fixedOn: '2026-06', quarter: 'Q2 2026', release: 'Release 4.6',
    title: 'Tax rate menu listed 140 rates alphabetically',
    before: 'Before · One long list of every tax rate',
    after: 'After · The account’s own country rates first, with search',
    whatChanged: 'The menu now shows the five rates for the account’s country first and lets people search the rest.',
    results: [
      { label: 'Time to set up tax', value: '2 min 10 s → 25 s', note: 'median, usability test' },
      { label: 'Support tickets', value: '−42 / qtr', note: 'wrong tax rate chosen' },
    ],
    shippedByIds: ['tomas', 'rosa'], kudos: 7, commentCount: 3,
  },
];

/** Paid-down KPI tiles (R5Paid). They cover all 6 fixes, including 2 not in the sample. */
export const paidTotals = {
  fixed: 6,
  fixedTrend: '+2 this qtr',
  loggedInPeriod: 29,
  ticketsRemoved: '−188 / qtr',
  hoursBack: '~95 h / mo',
  effortSpent: '~11 sprint-wks',
  effortMix: '3 Small · 2 Medium · 1 Large',
  earlierNotInSample: 2,
};
