# Design Debt Ledger — front-end prototype

A design team logs design debt with evidence and turns it into a ranked list a product
team can plan from. Sample company: **Brightline**, a fictional invoicing product. Every
person, number and ticket is made up.

React 18 + TypeScript + Vite, React Router, plain CSS with custom properties. No backend:
typed fixtures sit behind a fake API that answers after ~400 ms.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. Other scripts:

| Script | What it does |
| --- | --- |
| `npm run build` | Type-check and build to `dist/` (the dev "States" menu is left out) |
| `npm run typecheck` | TypeScript only |
| `npm run test:a11y` | Playwright + axe on every route and every `?state=`, plus interaction checks |

The accessibility tests start the dev server themselves. They need Chromium for Playwright 1.63
(`npx playwright install chromium` if you don't have it).

## Routes

| Route | Screen |
| --- | --- |
| `/planning` | Planning summary (the main screen) |
| `/items/:id` | Debt item, e.g. `/items/DD-031` |
| `/list` | Prioritised list. Filters, search, sort and chart live in the URL (`?q=&area=&status=&owner=&sort=&dir=&tab=&chart=0`) |
| `/paid` | Paid down |
| `/activity` | Plain activity feed (not a designed screen; the sidebar links to it) |

## Opening each designed state

Add `?state=` to a route. In dev, the floating **States** button (bottom right) has every one.

| State | URL |
| --- | --- |
| Planning, full | `/planning` |
| Planning, fewer than 3 ranked | `/planning?state=few` |
| Planning, nothing ranked | `/planning?state=empty` |
| Item, full | `/items/DD-031` |
| Item, new with no evidence | `/items/DD-054` |
| Item, evidence failed to load | `/items/DD-031?state=error` |
| List, full | `/list` |
| List, empty (first use) | `/list?state=empty` |
| List, no filter results | `/list?state=noresults` (rewrites itself to the designed filters: Reports · Planned Q1 · Mei Lindqvist) |
| List, loading | `/list?state=loading` (never resolves) |
| Paid down, full | `/paid` |
| Paid down, nothing fixed | `/paid?state=empty` |

`?state=loading` works on every route.

## Code map

```
reference/           design source: v5.css and the 13 R5*.dc.html screens + sidebar
src/styles/          tokens.css (variables from v5.css), components.css (v5.css rules), app.css (additions)
src/data/            typed fixtures: people, items, evidence + comments, fixes, activity
src/api.ts           fake API, in-memory store, ?state= handling
src/lib/rank.ts      ranking rule and effort weeks
src/components/      shared components (Button, Tag, Avatar, Tabs, Select, Dialog, Menu, Banner, ...)
src/screens/         Planning, Item, List, Paid (+ subfolders for their parts)
tests/a11y.spec.ts   axe on every route/state, dialog focus, live planning panel, rank order
```

**Ranking:** score = impact points × 2 − effort points (High 3, Medium 2, Low 1; S 1, M 2, L 3).
Ties go to more support tickets. This reproduces the designed order 1–9 exactly (Settings and the
date pickers tie on 3; Settings wins on 148 vs 37 tickets).

**Planning panel maths:** S ≈ 1, M ≈ 3, L ≈ 6 sprint-weeks against a capacity of 8. Ticking
Settings with the default 3 picks gives 11 of 8, which turns the bar coral and says
"Over capacity by 3 sprint-weeks" in words.

## Accessibility

- Token colours only. One new pairing: a coral bar fill (`--coral`) for over capacity, always with
  a text explanation next to it.
- Real `<button>`, `<a href>`, `<input>`, `<select>` everywhere. Filter and quarter controls are
  native selects dressed as the design's "Label: Value" buttons.
- Visible 2 px focus ring. Table rows show it with `:focus-within` while the title link stays the
  focus target, and the link is stretched over the row so the whole row opens the item.
- Dialogs trap focus, close on Esc or scrim click, and return focus to the opener. Menus support
  arrow keys, Home/End and Esc. Tabs use roving focus with arrow keys.
- Live regions: share link copied, comment posted, evidence added (polite toast); picked-items
  totals after each tick (polite, screen-reader only); evidence load error (`role="alert"`).
- `prefers-reduced-motion` turns off all transitions; otherwise fades are 150–180 ms.
- `npm run test:a11y` passes with zero axe violations (WCAG 2.0–2.2 A/AA + best practice) on all
  13 route/state combinations and with the Add evidence dialog open.

## Where this departs from the designs, and why

- **Partial sample data.** The designs quote workspace totals (23 open, 18 ranked, 6 fixed,
  "Show 11 more", "Show 2 earlier fixes", "Show all 14" evidence) but only show 12 rows, 4 fixes and
  5 pieces of evidence. The prototype keeps the designed totals and those buttons; pressing one
  says the rest isn't in the sample data, instead of inventing rows. Tab counts (Mine 4, Needs
  evidence 2) are workspace totals, so the filtered tables show fewer rows than the badge.
- **No-results copy** is generated from the active filters. With the designed filters it reads
  "There is 1 Reports item in other statuses" (the fixtures hold one Reports item) where the design
  says 2.
- **Settings time lost** is shown as "6 min" on its card; for totals it counts as 2 h / mo, the
  value that makes the designed KPI (~140 h / mo across the top 5) add up.
- **DD-031's status.** The item page shows "Ranked #2" plus "Picked for Q1 2027", while the list
  shows "Planned Q1". Both are kept: an item picked for a quarter reads "Planned Q1" in the
  Status column.
- **Sidebar counts** follow each design (7 in the young-workspace planning states, 0 when empty).
  The no-evidence design shows 24, the list design 23 with DD-054 already in it; the prototype
  shows 23.
- **Comment box** gets a small "Post" button next to the attach icon. The design only has
  the icon, which leaves posting to Enter alone.
- **Product area filter** on the planning summary filters the cards and KPIs. The **quarter
  select** switches the picked panel to an empty Q2 2027 plan.
- **Undesigned tabs** (Planning Discussion/History, item Evidence/Discussion/History, Paid By
  area/Results) show simple, real content built from the same components.
- **Actions with no designed outcome** (add screenshot, add a place, add people, invite, import
  a spreadsheet, account menu) show a short "not part of this prototype" toast. Uploads and
  integrations are out of scope.
- **Sidebar** is exactly the height of the window. Brand, search and the menu stay at the top and the
  account row at the bottom; only the Product areas and Team groups scroll if they still don't fit.
  Both groups fold in and out (a disclosure button with `aria-expanded`), and the browser remembers
  which are open. The sample-data note from the designs is removed on request.
- **Avatars** next to a visible name (table owners, workspace members) are hidden from screen
  readers so the name isn't read twice.
- **Fixed items** (DD-002, -004, -006, -009) exist so "View item" on Paid down opens a real page.
  They are not on the open list. Their item pages reuse the fix's before/after copy.
- **Evidence error** fails on the first attempt only, so **Try again** shows the recovery.
- **Kudos** updates straight away and settles with the fake API's count.
