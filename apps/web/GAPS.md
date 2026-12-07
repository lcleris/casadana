# Design-system gaps

One line per decision or component the design system lacks: `- <Thing>: <what it must do>. <Where it bites>.` Add a line the moment a role, variant or component is missing; do not add a literal or a one-off class instead. Delete the line in the change that closes it, along with its entry in the exception tables of `apps/web/src/conventions.test.ts`.

## Open

- Headline scale: one or two `clamp()` steps for section titles. Today 8 different clamps and 6 leadings across 13 headlines (`villa-gallery-bento.tsx`, `property-card.tsx`, `cta-strip.tsx`...).
- Stat values: a size step for hero and section stats in italic Fraunces (20/22, 24/30, 26/28, 30/34 today) and for the admin stat tile (24px vs 30px in `rating-breakdown-card.tsx`).
- Admin numerals: a role for mono amounts and timestamps in tables (11px and 11.5px today, `reservation-table.tsx`, `history-table.tsx`).
- Price suffix: per-night suffixes use `font-sans`, the system stack, not Inter, at 12, 13 and 16/22px (`villa-hero.tsx`, `property-card.tsx`, `villa-reviews.tsx`). Decide family and role.
- Star glyphs: one size per context for rating stars (13, 15, 18/22, 26px today) and whether their letter-spacing stays.
- Round icon button: a Button variant for the 28px paper circle (calendar arrows, guest steppers) and the 44px control on the dark photo viewer, with one hover and one focus style each. Today 4 icon sizes and focus styles only on the 44px set.
- Pills: a Button variant for the nav Reserve pill, the gallery outline pill and the lightbox category chip. Today 3 paddings and 2 trackings.
- Rating input: replace the two hand-rolled star pickers (`villa-review-form.tsx`, `add-review-dialog.tsx`) with ui-sdk Rating.
- Switch: replace `components/admin/ui/toggle.tsx` (hand-rolled `role="switch"`) with ui-sdk Switch.
- Admin type roles in the admin layout files: `routes/admin/**` and `admin-sidebar.tsx` still use arbitrary sizes, held back while the admin layout rework is in flight.
- Focus style for public hit areas: photo tiles use none, `outline-primary` or `outline-current` (`property-card.tsx`, `villa-gallery-bento.tsx`, `villa-lightbox.tsx`).
- Dark theme: `dark:` classes exist in `components/ui` but no dark token values. Decide whether dark mode is in scope; until then the classes are dead.
