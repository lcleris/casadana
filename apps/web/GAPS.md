# Design-system gaps

One line per decision or component the design system lacks: `- <Thing>: <what it must do>. <Where it bites>.` Add a line the moment a role, variant or component is missing; do not add a literal or a one-off class instead. Delete the line in the change that closes it, along with its entry in the exception tables of `apps/web/src/conventions.test.ts`.

## Open

- Headline scale: one or two `clamp()` steps for section titles. Today 8 different clamps and 6 leadings across 13 headlines (`villa-gallery-bento.tsx`, `property-card.tsx`, `cta-strip.tsx`...).
- Stat values: a size step for hero and section stats in italic Fraunces (20/22, 24/30, 26/28, 30/34 today).
- Admin headings: a role for the admin page title (24px bold `text-2xl` today, the five `routes/admin/_authed/*.tsx` pages) and the login card heading (20px bold `text-xl`, `routes/admin/login.tsx`). The admin roles stop at `text-admin-title` (14.5px, card titles).
- Admin numerals: a role for mono amounts and timestamps in tables (11px and 11.5px today, `reservation-table.tsx`, `history-table.tsx`).
- Price suffix: per-night suffixes use `font-sans`, the system stack, not Inter, at 12, 13 and 16/22px (`villa-hero.tsx`, `property-card.tsx`, `villa-reviews.tsx`). Decide family and role.
- Star glyphs: one size per context for rating stars (13, 15, 18/22, 26px today) and whether their letter-spacing stays.
- Dark theme: `dark:` classes exist in `components/ui` but no dark token values. Decide whether dark mode is in scope; until then the classes are dead.
