---
name: Casa DaNa & CasAy
description: Booking site and back-office for two holiday villas in Los Alcázares
colors:
  primary: "oklch(23.6% 0.108 253)"
  primary-container: "oklch(32.8% 0.085 258)"
  on-primary: "oklch(97.8% 0.002 60)"
  on-primary-container: "oklch(55.2% 0.062 265)"
  secondary: "oklch(47.2% 0.123 62)"
  secondary-container: "oklch(81.2% 0.089 78)"
  on-secondary-container: "oklch(29% 0.085 68)"
  secondary-fixed: "oklch(81.2% 0.089 78)"
  tertiary: "oklch(12.9% 0.008 0)"
  error: "oklch(40.3% 0.211 29.2)"
  error-container: "oklch(88.2% 0.082 25)"
  on-error-container: "oklch(23.5% 0.145 18)"
  background: "oklch(97.8% 0.002 60)"
  surface: "oklch(97.8% 0.002 60)"
  surface-dim: "oklch(85.7% 0.003 60)"
  surface-container-low: "oklch(96.6% 0.002 60)"
  surface-container: "oklch(94.6% 0.002 60)"
  surface-container-high: "oklch(92.6% 0.002 60)"
  inverse-surface: "oklch(19% 0.008 60)"
  inverse-on-surface: "oklch(96% 0.002 60)"
  on-surface: "oklch(12.1% 0.012 60)"
  on-surface-variant: "oklch(48.8% 0.022 60)"
  outline: "oklch(55.5% 0.03 60)"
  outline-variant: "oklch(79.5% 0.02 60)"
typography:
  display:
    fontFamily: "Fraunces, Noto Serif, Georgia, serif"
    fontSize: "clamp(64px, 9vw, 156px)"
    fontWeight: 300
    lineHeight: 0.88
    letterSpacing: "-0.035em"
    fontVariation: '"SOFT" 40'
  headline:
    fontFamily: "Fraunces, Noto Serif, Georgia, serif"
    fontSize: "clamp(40px, 5.4vw, 72px)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Fraunces, Noto Serif, Georgia, serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  lead:
    fontFamily: "Fraunces, Noto Serif, Georgia, serif"
    fontSize: "20px"
    fontWeight: 300
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.22em"
  label-sm:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "10px"
    letterSpacing: "0.22em"
  button:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.28em"
  micro:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "9px"
  small:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13px"
  admin-display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.25
  admin-title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14.5px"
    fontWeight: 600
  admin:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
  admin-meta:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12.5px"
  admin-caps:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "10.5px"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  gutter: "24px"
  gutter-md: "40px"
  container: "1440px"
  section: "80px"
  section-md: "140px"
  card: "20px"
components:
  button-editorial:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "18px 28px"
  button-editorial-hover:
    backgroundColor: "{colors.primary-container}"
  button-editorial-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "18px 28px"
  button-editorial-outline-hover:
    backgroundColor: "{colors.surface-container-low}"
  button-pill:
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "10px 18px"
  button-pill-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  button-round:
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    size: "28px"
  button-round-hover:
    backgroundColor: "{colors.surface-container-low}"
  button-admin-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    height: "32px"
    padding: "0 10px"
  button-admin-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    height: "32px"
    padding: "0 10px"
  button-admin-ghost-destructive:
    textColor: "{colors.on-surface-variant}"
    rounded: "{rounded.lg}"
    size: "28px"
  button-admin-ghost-destructive-hover:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.on-error-container}"
  input-admin:
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    height: "32px"
    padding: "4px 10px"
  input-booking:
    backgroundColor: "#ffffff"
    textColor: "{colors.primary}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  chip-category:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  badge-status-pending:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  badge-status-paid:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  card-admin:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.card}"
  dialog:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "24px"
    width: "480px"
  toast:
    backgroundColor: "{colors.inverse-surface}"
    textColor: "{colors.inverse-on-surface}"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
---

# Design System: Casa DaNa & CasAy

<!-- Captured from code in apps/web (src/globals.css, src/components/**, src/routes/**). PRODUCT.md does not exist yet; the qualitative language below (North Star, color names, philosophy) was inferred from the implementation rather than confirmed with the user. -->

## Overview

**Creative North Star: "The Villa Journal"**

The public site reads like a printed travel magazine laid over full-bleed photography of the two houses. Headlines are set in a light, soft-axis serif (Fraunces) with one word in each title switched to italic for emphasis; small print is set in tracked, uppercase monospace (JetBrains Mono) like captions and folios; body copy is a quiet sans (Inter). Color is restrained: a deep navy carries the brand, a warm sand/ochre is the single accent, and everything else sits on a nearly white, very slightly warm paper. The public pages are square-cornered and generous, with 140px vertical section rhythm on desktop and a 1440px editorial container.

The back-office (`/admin`) is a separate, denser register built on the primitives in `components/ui` (shadcn-style wrappers over ui-sdk): Inter throughout, 13 to 14.5px text, 8px-rounded cards with hairline borders, a navy sidebar, and tonal status pills. It shares the palette with the public site but drops the editorial typography, except for the monospace used on numbers and small meta lines.

Depth is mostly flat. One navy-tinted, long-falloff shadow ("editorial shadow") lifts photographs, the booking panel, dialogs and the toast; everything else separates with hairline borders and tonal surface steps.

**Key Characteristics:**
- Light Fraunces display type with an italic word per title (`italic-display`, SOFT 60).
- Uppercase monospace labels tracked at 0.22em to 0.28em for eyebrows, meta, buttons and form labels.
- Navy primary, sand accent, warm off-white paper; color is used in large blocks (navy marquee, navy footer, sand CTA strip), not sprinkled.
- Square corners on the public site; pills only for chips, round icon buttons and the nav "Reserve" button.
- Admin is a compact shadcn-style tool UI on the same tokens, with 8px radii.
- No dark theme: a `dark` custom variant is declared and shadcn `dark:` classes exist, but no dark token values are defined.

## Colors

A Material 3 role palette expressed in OKLCH: one navy, one warm sand accent, and a warm-neutral surface ladder. shadcn names (`foreground`, `muted`, `border`, `ring`, `destructive`...) are aliased onto these roles in `globals.css` so the `components/ui` primitives resolve to the same palette.

### Primary
- **Harbour Navy** (primary): the brand color. Primary buttons, footer and admin sidebar backgrounds, the marquee ribbon, display headlines on paper, selected calendar days, focus ring (`ring`), and the tint of the hero gradient overlays and the editorial shadow.
- **Night Harbour** (primary-container): hover state of every navy button and of sidebar links; approved-status pill background.
- **Paper on Navy** (on-primary): text on navy.

### Secondary
- **Ochre** (secondary): the small accent for text and icons on paper: eyebrow labels before section headlines (with a 24px rule), feature icons on property cards, rating stars, "pending" calendar dates.
- **Sand** (secondary-container / secondary-fixed): chip backgrounds (villa category), the full-width CTA strip on the home page, the selected stay range in the booking calendar, and the "pending" status pill. A 55% mix of it marks pending nights in the availability calendar.
- **Burnt Sand** (on-secondary-container): text on Sand.

### Tertiary
- **Ink** (tertiary): declared but rarely used directly; part of the generated Material set.

### Neutral
- **Warm Paper** (background / surface): page and card background. Near-white with a slight warm hue (60).
- **Paper Low / Paper / Paper High** (surface-container-low, surface-container, surface-container-high): alternating section bands (the gallery and every other property card sit on Paper Low), hover fills for outline buttons and calendar days, table header rows, muted and accent aliases.
- **Booked Grey** (surface-dim): fill for booked nights in the availability calendar.
- **Ink Text** (on-surface): body and heading text in admin and forms.
- **Driftwood** (on-surface-variant): secondary text, captions, labels, table meta, price line items.
- **Hairline** (outline-variant): every border and divider: cards, tables, booking panel fields, FAQ rows, `border` and `input` aliases.
- **Inverse Ink** (inverse-surface): toast background; at 40% it is the dialog backdrop.
- **Pure white** (`#fff` / `white`): booking-panel field rows and the date-picker popover use white rather than Warm Paper, and hero/footer text uses white and `slate-300` from Tailwind's default palette rather than tokens.

### Error
- **Brick** (error / error-container / on-error-container): form error text and banners (`border-error/30 bg-error-container/20`), destructive buttons (`destructive` alias at 10% fill), rejected-status pill, hover of admin delete icons.

### Named Rules
**The One Accent Rule.** Sand/Ochre is the only accent. New emphasis uses navy weight or italic Fraunces before it reaches for another hue.

**The Navy Block Rule.** Navy appears in solid, full-width blocks (marquee, footer, admin sidebar, primary buttons) rather than as thin decorative strokes.

## Typography

**Display Font:** Fraunces (with Noto Serif, Georgia, serif), variable axes opsz, wght 300 to 700, SOFT, WONK, loaded from Google Fonts in `index.html`.
**Body Font:** Inter (with system-ui, sans-serif), wght 300 to 700.
**Label/Mono Font:** JetBrains Mono (with ui-monospace), wght 400 and 500.

**Character:** A soft, light, high-contrast serif for voice and a technical monospace for the small print; Inter stays out of the way between them.

Theme variables: `--font-display` and `--font-headline` are both Fraunces; `--font-body` and `--font-label` are both Inter; `--font-mono` is JetBrains Mono. Only `font-display`, `font-body` (set on `body`) and `font-mono` are used in components. A few price suffixes use `font-sans`, which is Tailwind's default system stack, not Inter (open in `GAPS.md`).

### Hierarchy

Every size below is a `--text-*` role in `src/globals.css`, used as a class (`text-label`). A role sets the size and, for caps roles, the tracking. Family and case stay separate classes (`font-mono uppercase`, `font-display italic`). The role list is mirrored in `TEXT_ROLES` in `src/lib/utils.ts` so `cn()` merges roles as sizes, and `src/lib/utils.test.ts` fails when the two drift.

| Role | Class | Value | Use |
| --- | --- | --- | --- |
| Display | `text-[clamp(64px,9vw,156px)]` | Fraunces 300, 0.88, -0.035em | Home and villa hero titles, white over photography, one italic word per line |
| Headline | `text-[clamp(40px,5.4vw,72px)]` | Fraunces 300, 1.0, -0.025em | Section titles. Other clamps exist and are open in `GAPS.md` |
| Title, large | `text-title-lg` | 28px | Booking panel heading, footer wordmark, large italic prices |
| Title | `text-title` | 22px | FAQ questions, nav wordmark, italic values (`md:` step up from `text-title-sm`) |
| Title, small | `text-title-sm` | 18px | Booking panel values, lightbox brand |
| Lead | `text-lead` | 20px, Fraunces 300 | The one-line tagline above property body copy |
| Body | `text-body` | 15px, leading-relaxed | Paragraphs on paper, in Driftwood |
| Small | `text-small` | 13px | Helper and error text, calendar day numbers |
| Label | `text-label` | 11px, 0.22em | Eyebrows, nav links, meta, legends, footer titles. Always `font-mono uppercase` except mono captions |
| Button | `text-button` | 11px, 0.28em | Editorial button text. Comes with `variant="editorial"`, never set by hand |
| Label, small | `text-label-sm` | 10px, 0.22em | Booking field labels, sublines |
| Micro | `text-micro` | 9px | Calendar night prices, stamps. Add `tracking-label` for caps |
| Admin display | `text-admin-display` | 24px, line-height 1.25, with `font-bold` | Admin page titles (`AdminPageHeader`), the login title, stat values (mono) |
| Admin title | `text-admin-title` | 14.5px, with `font-semibold` | Admin card titles |
| Admin | `text-admin` | 13.5px | Admin body, table cells, form text |
| Admin meta | `text-admin-meta` | 12.5px | Card subtitles, field labels (`font-semibold`), secondary lines |
| Admin caps | `text-admin-caps` | 10.5px, 0.08em | Table headers and stat labels, the login eyebrow and the sidebar subline, with `font-semibold uppercase` |

The primitives in `components/ui` and every admin file use these roles only. Tailwind's built-in sizes (`text-sm`, `text-2xl`…) fail the "typography" test in `conventions.test.ts`, except the 16px mobile size on inputs, which stops iOS zooming on focus. The admin also never uses the public roles (`text-label`, `text-small`…), which the same test checks.

### Named Rules
**The Closed Scale Rule.** Text sizes and caps tracking come from the roles above. `text-[Npx]` and positive `tracking-[…em]` fail `bun run test` (`src/conventions.test.ts`, "typography") outside the exception table in that file. No role fits? Add a line to `GAPS.md`; do not add a literal.

### Named Rules
**The Italic Word Rule.** Each editorial headline sets exactly one word or name in italic (`italic-display`: italic with SOFT 60, WONK 0). The italic word carries the emphasis; weight stays light.

**The Mono Caption Rule.** Anything that labels rather than says (eyebrow, field label, button, meta, legend) is uppercase JetBrains Mono with wide tracking. Body sentences are never set in mono.

## Layout

- **Container:** `max-w-[1440px]`, centered, with 24px side padding below `md` and 40px from `md` (768px) up. Used by the navbar, every section and the footer.
- **Section rhythm:** 80px vertical padding on mobile; 140px on desktop for the main villa sections (gallery, FAQ...); property cards and the CTA strip use 80 to 96px. Sections alternate between Warm Paper and Paper Low to separate without rules.
- **Hero:** full viewport (`h-screen`, min 600 to 720px), photo with a navy vertical gradient (0.5 to 0.1 to 0.65 alpha), content pinned to the bottom in a three-row grid: title, a bordered stat band (2 columns mobile, 4 from `md`, white/25 hairlines), then copy and a scroll cue.
- **Asymmetric two-column splits:** property cards alternate `7fr/5fr` and `5fr/7fr`; FAQ uses `1fr/1.4fr`; section intros use `auto/1fr` with the description right-aligned on desktop. Gaps are 40 to 96px.
- **Gallery:** 12-column bento grid on desktop with 220px auto rows and 12px gaps; single column on mobile.
- **Navbar:** fixed, three-column grid (`1fr auto 1fr`) from `lg` (1024px); links hide below `lg`, the language selector below `md`.
- **Booking panel:** sticky at `top-28` (112px) from `md`.
- **Admin:** from `md` (768px), a fixed `236px` sidebar plus a main area with 40px x 32px padding. Below `md` the sidebar becomes a sticky 56px navy top bar (brand and a menu button) that opens the same links in a left drawer, and the main area drops to 16px x 24px padding. Taps are 44px on a phone (menu, drawer links, booking card actions, property switch, pager, row delete buttons). The reservations list is stacked cards below `md` and a table from `md`; the review and history tables restack their rows on a phone; the admin users table wraps. Cards use 20px internal padding; forms are a 2-column grid from `sm` (640px) with 16px gaps; stat tiles are 2 columns on a phone and auto-fit at min 150px. Dialogs keep 16px from each screen edge and scroll inside when taller than the screen.
- **Breakpoints:** Tailwind defaults (`sm` 640px, `md` 768px, `lg` 1024px).

## Elevation & Depth

Flat by default, with tonal layering (Paper, Paper Low, white field rows) and hairline borders doing most of the separation. A single bespoke shadow, tinted with the primary navy, lifts the few things that should feel like objects on the page.

### Shadow Vocabulary
- **Editorial shadow** (`--shadow-editorial` via `shadow-editorial` or the `.editorial-shadow` utility): property photographs and their badge, the booking panel and its date popover, dialogs, the admin login card, the toast.
- **Scrolled navbar** (a one-off 0 20px 40px -20px navy at 12%): appears when the page scrolls past 50px, with the navbar switching from a translucent dark-on-photo state to 95% Warm Paper.
- **shadcn default** (`shadow-md`): the select popup only.

### Named Rules
**The Navy Shadow Rule.** Shadows are tinted with the primary navy, never neutral black, and are reserved for photographs and floating panels.

## Shapes

Two shape languages share the palette:

- **Public site: square.** Photographs, buttons, the booking panel, its field rows and the date popover all have 0 radius (the `editorial` Button variants carry `rounded-none`; booking inputs set it explicitly). Round shapes are reserved for pills (category chip, nav "Reserve" button), 28px circular icon buttons (calendar arrows, guest steppers, FAQ plus), and the 42px circle that marks check-in and check-out dates.
- **Admin and shadcn primitives: softly rounded.** Buttons, inputs, cards, stat tiles and select popups are 8px (`rounded-lg`); every Button size, icon buttons included, is 8px too; sidebar links are 6px (`rounded-md`); the dialog and login card are 12px (`rounded-xl`); status pills and the switch are fully round.
- **Hairlines over fills:** 1px `outline-variant` borders define cards, tables, FAQ rows and the stacked booking fields (rows share borders via `border-t-0`/`border-b-0`).
- **Diagonal split cells:** a calendar day half-filled on the diagonal (top-left = previous night, bottom-right = own night) marks changeover days; this is a signature shape of the booking calendar.

## Components

### Buttons

Every button is `Button` from `components/ui/button.tsx`, or `buttonVariants(...)` on a `Link`, `<a>`, `DialogTrigger` or `DialogClose`. A raw `<button>` fails `bun run test` (`src/conventions.test.ts`, "controls") outside the exception table in that file. No variant fits? Add a line to `GAPS.md`.

| Kind | Code | Look |
| --- | --- | --- |
| Editorial primary (public) | `variant="editorial" size="editorial"` | Square, Harbour Navy, `text-button` mono uppercase, 18px x 28px, 14px trailing arrow, hover Night Harbour, disabled 60% |
| Editorial outline (public) | `variant="editorial-outline" size="editorial"` | Square, hairline border, navy `text-button`, same 18px x 28px, hover Paper Low |
| Editorial on Sand | `variant="editorial"` plus `className="bg-secondary-fixed text-on-secondary-container hover:bg-background"` | The sister-villa block only |
| Admin default | `variant="default"` | 8px radius, 32px (`default`), 28px (`sm`), 24px (`xs`), 36px (`lg`); Inter medium in `text-admin`, `text-admin-meta` on `sm` and `xs` |
| Admin outline | `variant="outline"` | Hairline on paper, hover Paper; dialog Cancel buttons |
| Round icon (public) | `variant="round" size="round-sm"` | 28px paper circle, hairline border, navy 14px icon, hover Paper Low, 44px tap area. Calendar arrows, guest steppers |
| Round icon on dark | `variant="round-inverse" size="round-lg"` | 44px circle on the photo viewer and lightbox, translucent border, light tint on hover |
| Pill (public) | `variant="pill" size="pill"` | Full radius, `text-label` mono uppercase, 10px x 18px, hairline border, hover Harbour Navy fill. Nav Reserve, gallery "all photos" |
| Pill on dark | `variant="pill-inverse" size="pill"` | Lightbox category chips, as `SegmentedControlItem`s. `data-checked` gives the solid light fill of the selected chip |
| Admin delete icon | `variant="ghost-destructive" size="icon-sm"` | Driftwood icon, Brick container on hover |
| Other variants | `secondary`, `ghost`, `destructive`, `link` | shadcn defaults on the palette |

Admin and editorial variants share a 3px navy/50 focus ring. The round and pill variants, and every public hit area such as a photo tile, use a 2px outline in the current text colour at a 2px offset (`focus-visible:outline-current`), which reads on paper and on the dark viewer. All variants share a 1px press nudge (`active:translate-y-px`) and 50% disabled opacity (60% for editorial).

The FAQ plus is a `<summary>` marker, not a button. It keeps its own 28px circle that fills navy and turns 45 degrees when open.

### Chips and Badges
- **Category chip:** pill, Sand background, Burnt Sand text, mono 11px uppercase 0.22em, 6px x 14px.
- **Photo badge:** square Warm Paper tag pinned 24px into the top-left of a property photo, navy mono label, editorial shadow.
- **Status pills (admin):** fully round, 11.5px/600 Inter, 4px x 10px. Pending: Sand on Burnt Sand; approved: Night Harbour container with Paper text; paid: solid navy; rejected: Brick container; cancelled: Paper High on Driftwood.

### Cards / Containers
- **Property card:** not a boxed card but a full-width section: photo (16:10, editorial shadow, 1.04 scale on hover over 700ms) beside the text column; features in a 3-column row between hairlines; price in italic Fraunces 26px.
- **Admin card:** 8px radius, hairline border, Warm Paper fill, header row (title 14.5px/600, optional 12.5px sub, right-aligned action) separated by a hairline, 20px body padding or flush for tables.
- **Stat tile:** 8px radius, hairline, 11px uppercase label, 24px bold mono value.
- **Filter tile (admin):** `StatFilterTile`, a stat tile that is an outline `Button` (`h-auto`, label above value, `aria-pressed`). The pressed tile fills Harbour Navy with Paper text. The reservations page shows one per status plus "Toutes", inside a `fieldset` with the screen-reader legend "Filtrer les réservations par statut", bound to the `?status=` search param; a click sets the status and resets the page, "Toutes" clears it. Use it only where the tile filters the list below it.
- **Requests block (admin):** `PendingRequests`, the first card of the reservations page, titled "À traiter (n)". One row per request waiting for an answer: guest, dates, then nights, guests and source on one muted line, then the guest's e-mail. "Approuver" is the default Button and "Refuser" the outline one, 44px and side by side below `md`. An overlap with a confirmed stay disables "Approuver" and says why in Brick text under the row. Empty reads "Aucune demande en attente." Below it, pending rows of the full list keep only "Annuler le séjour", so each request is answered in one place. The block is hidden while the "En attente" filter is on, and the list then carries all the actions. A stay total and the guest's phone are left out: the booking response carries neither.
- **Draft rule row (admin):** "Ajouter une règle" opens a `DraftRuleRow` at the top of the season rules, tinted Paper Low, with an empty name and period and the villa's base price. Nothing reaches the API until "Enregistrer la règle" passes validation (name, valid period, price above 0); "Abandonner" discards it. The existing rows keep saving on edit.
- **Booking panel:** square, hairline, editorial shadow, 24px (32px from `md`) padding, sticky.

### Inputs / Fields

Every form control comes from `components/ui`: `Field` with `FieldLabel` and `FieldError`, `Input`, `Textarea`, `Select`, `Switch` and `StarRating`, all ui-sdk underneath. A `Field` links its label to the control inside it, so no `htmlFor`/`id` pairs; pass `invalid` to show `FieldError`. Raw `<input>`, `<label>`, `<select>`, `<textarea>` and `role="switch"` fail the same "controls" test as raw buttons.

- **Admin input (shadcn):** 32px, 8px radius, hairline border, transparent fill, `text-admin` from `md` (16px below it so iOS Safari doesn't zoom on focus). `Textarea` and the `Select` trigger match; focus switches the border to navy with a 3px navy/50 ring; invalid shows a Brick border and ring; disabled at 50%.
- **Field label:** `FieldLabel` defaults to the admin label, `text-admin-meta` semibold in Driftwood, and `FieldError` to `text-admin-meta` Brick. Public forms override both with their mono `text-label-sm` style.
- **Booking fields:** a stacked list of white rows separated by hairlines, each with a 10px mono uppercase label above a borderless 15px navy input (`rounded-none`, no ring, no shadow); placeholders in Driftwood at 50%. Errors appear in a Brick banner below the stack.
- **Switch (admin):** `Switch`, 38px x 22px pill, navy when on, Hairline when off, 18px white knob sliding 16px. Disabled at 50%; the review table disables "Afficher en premier" until the review is published and says so under it.
- **Star rating:** `StarRating`, one radio per star laid over a ★ glyph; filled stars Ochre on the public form, Ink Text in admin. Name it with the enclosing `FieldLabel`.

### Navigation
- **Public navbar:** fixed and blurred (`backdrop-blur-md`). Over the hero: 18% paper wash, white text. After 50px of scroll: 95% Warm Paper, navy text, navy shadow, vertical padding 20px to 16px; all over 300ms. Links are mono 11px uppercase 0.22em at 90% opacity with a 1px underline that scales in from the left on hover (300ms). Brand is italic Fraunces 22px over a 9px mono subline.
- **Admin sidebar:** from `md`, a 236px navy column; links are 13.5px/500 at 75% opacity with a 16px icon, 6px radius; hover fills Night Harbour; the active link inverts to white with navy text. Below `md` the same links sit in a left drawer (`components/ui/drawer.tsx`) opened from a 44px menu button in a 56px navy top bar, with 44px-tall rows and a close button.
- **Property switch:** ui-sdk segmented control, 32px like the default Button so it sits level with a page action: a 2px Paper Mid track, 28px items in `text-admin` medium, and a navy indicator that slides between them.
- **Footer:** navy, 96px top padding, four columns from `lg` (1.6fr/1fr/1fr/1fr), mono column titles, `slate-300` links that turn Sand (`secondary-fixed`) on hover.

### Overlays
- **Dialog:** ui-sdk dialog in the top layer, centered, max 480px, 12px radius, Warm Paper, 24px padding, editorial shadow, over a 40% Inverse Ink backdrop; `DialogTitle` is `text-admin-title` semibold, like a card title; content and backdrop fade over 150ms.
- **Confirm dialog (admin):** `ConfirmDialog` for any action the owners cannot take back (refusing or cancelling a stay, deleting a booking, rule, review or admin). The title asks the question and names its subject ("Refuser la demande de Claire Martin ?"), the body (`DialogDescription`) states the consequence, including the e-mail the guest receives, and the destructive button repeats the verb ("Refuser la demande"), never a bare "Confirmer". "Annuler" is the outline button. Routine one-click actions such as approving have no dialog. It keeps its last content during the 150ms fade-out.
- **Select:** ui-sdk popup in the top layer, on Warm Paper with a 10% ink ring, 8px radius and `shadow-md`; fades and scales from 95% over 100ms.
- **Toast:** call `toast(message)` from `components/ui/toast`, with `<Toaster />` rendered once per layout. Bottom-right, Inverse Ink box (8px radius), `text-admin`, editorial shadow; shows for 5s, long enough to read what happened, and a new toast replaces the current one.

### Admin states

A list or card that loads data wraps its body in `QueryBody` (`components/admin/ui/query-body.tsx`). Loading is `EmptyState` reading "Chargement…". A failed fetch with nothing to show is a `role="alert"` block with "Impossible de charger les réservations. Vérifiez votre connexion puis réessayez." and an outline `Réessayer` button that refetches; it never falls through to the empty message, so an outage cannot read as "no bookings". Rows already on screen stay when only a background refetch fails. Empty is `EmptyState` with a sentence saying what will appear there.

### Marquee Ribbon (signature)
A navy band of italic light Fraunces phrases (20px, 26px from `md`) separated by Sand "✦" glyphs, scrolling left continuously over 60s.

### Availability Calendar (signature)
A 7-column grid of 42px cells inside the booking panel. Each free day shows its nightly price in 9px mono under the date. Booked nights are filled Booked Grey with struck-through dates; pending nights use a 55% Sand fill with an ochre dashed underline; changeover days split on the diagonal. Check-in and check-out are navy circles; the range between them is Sand (50% while previewing on hover).

### Motion

Motion is ambient on the public site and almost absent in the admin.

- **Hero photo drift** (`float-bg`): scale 1.05 to 1.14 over 22s, ease-in-out, infinite alternate.
- **Marquee** (`marquee`): translateX to -50% over 60s, linear, infinite.
- **Scroll cue** (`scroll-cue`): a 64px hairline that wipes in from the left and out to the right over 2.4s, ease-in-out, infinite.
- **Image hover:** photographs scale to 1.04 (property) or 1.06 (gallery, also on focus-visible) over 700ms ease-out.
- **State transitions:** navbar and nav underline 300ms; FAQ toggle rotate 300ms; buttons and links use Tailwind's default 150ms color transition; toast slides up 8px and fades over 200ms.
- **Overlays** animate with `data-starting-style` / `data-ending-style` transitions set by ui-sdk (dialog fade 150ms, select fade and scale 100ms). There are no `animate-in` utilities: `tw-animate-css` is not installed.
- **No reduced-motion handling.** No `motion-reduce:` variant or `prefers-reduced-motion` query exists; the infinite hero drift, marquee and scroll cue always run, and `html` has `scroll-behavior: smooth`.

## Do's and Don'ts

### Do:
- **Do** use the theme roles (`primary`, `secondary-container`, `on-surface-variant`, `outline-variant`...) rather than raw OKLCH or Tailwind palette colors; the shadcn aliases already map onto them.
- **Do** set public-site headlines in light Fraunces with one italic word (`italic-display`), and every label and eyebrow in `font-mono text-label uppercase`.
- **Do** take every text size from a `--text-*` role and every button from `Button` / `buttonVariants`; log what is missing in `GAPS.md`.
- **Do** keep public-site buttons, panels and photos square, and reserve full rounding for chips, round icon buttons and the nav reserve pill.
- **Do** keep admin screens on the `components/ui` primitives and `AdminCard` / `StatTile` / `AdminField`, with 8px radii and 13 to 14.5px Inter.
- **Do** use the editorial shadow (navy-tinted) for anything that floats; separate everything else with hairlines and surface steps.
- **Do** show ratings and review counts only from approved back-office reviews (`usePublishedRating`); with none, show nothing or 0, never a placeholder score.

### Don't:
- **Don't** introduce a second accent hue alongside Sand/Ochre.
- **Don't** use neutral black or Tailwind default shadows on the public site.
- **Don't** restyle a `Button` into an editorial one with class overrides; use `variant="editorial"`.
- **Don't** write `text-[Npx]`, positive `tracking-[…em]` or a raw `<button>`; the conventions test fails on them.
- **Don't** use `animate-in` / `fade-in-*` / `zoom-in-*` classes; `tw-animate-css` is not loaded. Transition on `data-starting-style` / `data-ending-style` instead.
- **Don't** add `dark:` styling expecting it to work; there are no dark token values.
