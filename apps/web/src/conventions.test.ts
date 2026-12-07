// House conventions no linter covers, checked over the source tree.
import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

const root = path.join(import.meta.dir, "../../..")

function read(file: string) {
  return readFileSync(path.join(root, file), "utf-8")
}

describe("colors", () => {
  test("are written in OKLCH, never hex, rgb() or hsl()", () => {
    const legacyColor = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?)\(/iu
    const files = [
      ...new Bun.Glob("apps/web/{src/**/*.{css,ts,tsx},index.html}").scanSync({ cwd: root }),
    ]
    const offenders = files
      .filter((file) => !file.includes("/paraglide/") && !file.endsWith("routeTree.gen.ts"))
      .flatMap((file) =>
        read(file)
          .split("\n")
          .flatMap((line, index) => (legacyColor.test(line) ? [`${file}:${index + 1}`] : [])),
      )
    expect(offenders).toEqual([])
  })
})

const webSources = [...new Bun.Glob("apps/web/src/**/*.tsx").scanSync({ cwd: root })].filter(
  (file) => !file.includes("/paraglide/"),
)

// One entry per file that may break a design-system rule, with the reason.
// The paired test drops entries once the file no longer needs them.
type Exceptions = Record<string, string>

const ADMIN_LAYOUT_IN_FLIGHT = "Admin layout rework in flight; move to text-admin* roles (GAPS.md)"

const OFF_SCALE_TEXT: Exceptions = {
  "apps/web/src/components/admin/admin-sidebar.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/history.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/owner.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/pricing.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/reservations.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/reviews.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/login.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/components/admin/history/history-table.tsx":
    "Mono timestamps in tables have no admin role yet (GAPS.md: admin numerals)",
  "apps/web/src/components/admin/reservation-table.tsx":
    "Mono amounts in tables have no admin role yet (GAPS.md: admin numerals)",
  "apps/web/src/components/sections/villa-hero.tsx":
    "Licence number and font-sans price suffix are undecided (GAPS.md: price suffix)",
  "apps/web/src/components/sections/villa/villa-gallery-bento.tsx":
    "32px placeholder glyph for a missing photo is decorative, not text",
  "apps/web/src/components/sections/villa/villa-local-area.tsx":
    "Stat value sizes are undecided (GAPS.md: stat values)",
  "apps/web/src/components/sections/villa/villa-review-form.tsx":
    "Star glyph size and stat value sizes are undecided (GAPS.md)",
  "apps/web/src/components/sections/villa/villa-reviews.tsx":
    "Score numeral, star glyphs and price suffix are undecided (GAPS.md)",
}

const RAW_BUTTON: Exceptions = {
  "apps/web/src/components/admin/admin-sidebar.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/history.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/pricing.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/reservations.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/routes/admin/_authed/reviews.tsx": ADMIN_LAYOUT_IN_FLIGHT,
  "apps/web/src/components/admin/reviews/add-review-dialog.tsx":
    "Star picker; ui-sdk Rating is the replacement (GAPS.md: rating input)",
  "apps/web/src/components/sections/villa/villa-review-form.tsx":
    "Star picker; ui-sdk Rating is the replacement (GAPS.md: rating input)",
  "apps/web/src/components/admin/ui/toggle.tsx":
    "Hand-rolled role=switch; ui-sdk Switch is the replacement (GAPS.md)",
  "apps/web/src/components/sections/villa/villa-booking-calendar.tsx":
    "Day cells are grid hit areas; round month arrows have no Button variant (GAPS.md)",
  "apps/web/src/components/sections/villa/villa-booking-fields.tsx":
    "Round 28px guest steppers have no Button variant yet (GAPS.md: round icon)",
  "apps/web/src/components/sections/villa/villa-booking.tsx":
    "Date trigger is a full-width field row, not a button style",
  "apps/web/src/components/sections/villa/villa-gallery-bento.tsx":
    "Photo tiles are image hit areas; pill CTA has no Button variant (GAPS.md: pills)",
  "apps/web/src/components/sections/villa/villa-lightbox.tsx":
    "Photo tiles and category chips; chips have no Button variant (GAPS.md: pills)",
  "apps/web/src/components/sections/villa/villa-photo-viewer.tsx":
    "44px controls on the dark viewer have no Button variant (GAPS.md: round icon)",
}

function offendersOf(pattern: RegExp, exceptions: Exceptions, files: Array<string>) {
  return files
    .filter((file) => !(file in exceptions))
    .flatMap((file) =>
      read(file)
        .split("\n")
        .flatMap((line, index) => (pattern.test(line) ? [`${file}:${index + 1}`] : [])),
    )
}

function staleExceptions(pattern: RegExp, exceptions: Exceptions) {
  return Object.keys(exceptions).filter((file) => !pattern.test(read(file)))
}

const OFF_SCALE = /text-\[\d+(?:\.\d+)?px\]|tracking-\[0?\.\d+em\]/u
const RAW_BUTTON_TAG = /<button\b/u

describe("typography", () => {
  test("sizes and caps tracking come from the --text-* roles", () => {
    expect(offendersOf(OFF_SCALE, OFF_SCALE_TEXT, webSources)).toEqual([])
  })

  test("every off-scale exception is still needed", () => {
    expect(staleExceptions(OFF_SCALE, OFF_SCALE_TEXT)).toEqual([])
  })
})

describe("buttons", () => {
  const consumers = webSources.filter((file) => !file.includes("/components/ui/"))

  test("go through Button or buttonVariants, not a raw <button>", () => {
    expect(offendersOf(RAW_BUTTON_TAG, RAW_BUTTON, consumers)).toEqual([])
  })

  test("every raw <button> exception is still needed", () => {
    expect(staleExceptions(RAW_BUTTON_TAG, RAW_BUTTON)).toEqual([])
  })
})

describe("design-system exceptions", () => {
  test("give a reason", () => {
    const short = Object.entries({ ...OFF_SCALE_TEXT, ...RAW_BUTTON })
      .filter(([, reason]) => reason.length < 20)
      .map(([file]) => file)
    expect(short).toEqual([])
  })
})

describe("oxlint", () => {
  test("findings are fixed, never frozen in a suppressions baseline", () => {
    expect(existsSync(path.join(root, "oxlint-suppressions.json"))).toBe(false)
  })
})

describe("agent docs", () => {
  test("only name paths that exist", () => {
    const pathLike = /`(?<path>(?:apps|packages|docs|scripts)\/[^\s*<>`]+|[A-Z]+\.md)`/gu
    const missing = ["AGENTS.md"].flatMap((doc) =>
      [...read(doc).matchAll(pathLike)]
        .map((match) => match.groups?.path ?? "")
        .filter((file) => !existsSync(path.join(root, file)))
        .map((file) => `${doc}: ${file}`),
    )
    expect(missing).toEqual([])
  })
})
