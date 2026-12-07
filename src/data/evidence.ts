import type { Comment, Evidence, EvidenceType } from './types';

export const evidence: Evidence[] = [
  {
    id: 'ev-1', itemId: 'DD-031', type: 'ticket', source: 'Ticket #48213 · 28 Nov 2026', addedById: 'kofi',
    excerpt: '“It just says payment failed. Is it my card or your system? My customer is waiting.”',
    link: 'https://support.brightline.example/tickets/48213',
  },
  {
    id: 'ev-2', itemId: 'DD-031', type: 'analytics', source: 'Pay invoice funnel · Sep–Nov 2026', addedById: 'rosa',
    excerpt: '9.1% of customers leave the Pay invoice page after a failed payment. 61% of them never pay online.',
    link: 'https://analytics.brightline.example/funnels/pay-invoice',
  },
  {
    id: 'ev-3', itemId: 'DD-031', type: 'quote', source: 'Interview · bakery owner, 4 staff · 14 Oct 2026', addedById: 'priya',
    excerpt: '“I had to phone my customer and read out our bank details because the error didn’t say what was wrong.”',
    link: 'https://research.brightline.example/interviews/2026-10-14',
  },
  {
    id: 'ev-4', itemId: 'DD-031', type: 'ticket', source: 'Support report · Q3 2026', addedById: 'kofi',
    excerpt: 'Tag “payment-error”: 212 tickets last quarter, the most-used tag.',
    link: 'https://support.brightline.example/reports/q3-2026',
  },
  {
    id: 'ev-5', itemId: 'DD-031', type: 'analytics', source: 'Payment retries dashboard · Nov 2026', addedById: 'rosa',
    excerpt: 'Customers retry the same card 3.4 times on average before leaving.',
    link: 'https://analytics.brightline.example/dashboards/payment-retries',
  },
];

/** Full evidence breakdown per item (the sample shows the latest 5 of DD-031's 14). */
export const evidenceBreakdown: Record<string, Record<EvidenceType, number>> = {
  'DD-031': { ticket: 6, analytics: 5, quote: 3 },
};

export const evidenceTypeLabel: Record<EvidenceType, { tag: string; plural: string; filter: string }> = {
  ticket: { tag: 'Support ticket', plural: 'support tickets', filter: 'Tickets' },
  analytics: { tag: 'Analytics', plural: 'analytics', filter: 'Analytics' },
  quote: { tag: 'User quote', plural: 'user quotes', filter: 'Quotes' },
};

export const comments: Comment[] = [
  { id: 'c-1', itemId: 'DD-031', authorId: 'ana', when: '4 Dec', text: 'Picked for Q1. Can we pair the new messages with the payment reminders launch in Q2?' },
  { id: 'c-2', itemId: 'DD-031', authorId: 'mei', when: '5 Dec', text: 'I’ve drafted copy for the 6 most common errors. Each one says what happened and what to do next.' },
  { id: 'c-3', itemId: 'DD-031', authorId: 'kofi', when: '35m ago', text: 'Added 3 more tickets from this week. Same pattern: people don’t know if it’s their card or us.' },
  { id: 'c-4', itemId: 'DD-054', authorId: 'jonah', when: 'today, 10:16', text: 'Spotted this while pairing with support. Kofi, can your team pull the “search” tickets?' },
];
