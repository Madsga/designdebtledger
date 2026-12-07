import type { Person } from './types';

/** Brightline is fictional. Every person here is made up. */
export const people: Person[] = [
  { id: 'ingrid', name: 'Ingrid Holm', initials: 'IH', role: 'Design lead', tint: 'teal' },
  { id: 'priya', name: 'Priya Nair', initials: 'PN', role: 'Product designer', tint: 'violet', presence: 'Editing DD-031 now', online: true },
  { id: 'tomas', name: 'Tomás Reyes', initials: 'TR', role: 'Product designer', tint: 'blue', presence: '4 items · active 12m ago', online: true },
  { id: 'jonah', name: 'Jonah Feld', initials: 'JF', role: 'Frontend engineer', tint: 'amber', presence: '3 items · active 1h ago' },
  { id: 'mei', name: 'Mei Lindqvist', initials: 'ML', role: 'Content designer', tint: 'pink', presence: '4 items · active today' },
  { id: 'ana', name: 'Ana Sato', initials: 'AS', role: 'Product manager', tint: 'green', presence: 'Product manager · viewer' },
  { id: 'kofi', name: 'Kofi Owusu', initials: 'KO', role: 'Support lead', tint: 'coral' },
  { id: 'rosa', name: 'Rosa Berg', initials: 'RB', role: 'Data analyst', tint: 'slate' },
];

export const CURRENT_USER_ID = 'ingrid';

/** Shown in the sidebar Team list, in this order. */
export const sidebarTeamIds = ['priya', 'tomas', 'jonah', 'mei', 'ana'];

const byId = new Map(people.map((p) => [p.id, p]));

export function person(id: string): Person {
  const p = byId.get(id);
  if (!p) throw new Error(`Unknown person ${id}`);
  return p;
}
