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

const OFF_SCALE_TEXT: Exceptions = {
  "apps/web/src/components/admin/history/history-table.tsx":
    "Mono timestamps in tables have no admin role yet (GAPS.md: admin numerals)",
  "apps/web/src/components/admin/reservation-table.tsx":
    "Mono amounts in tables have no admin role yet (GAPS.md: admin numerals)",
  "apps/web/src/components/sections/villa-hero.tsx":
    "Licence number and font-sans price suffix are undecided (GAPS.md: price suffix)",
  "apps/web/src/components/sections/villa/villa-gallery-bento.tsx":
    "Photo tiles are full-bleed image hit areas, not a button style",
  "apps/web/src/components/sections/villa/villa-local-area.tsx":
    "Stat value sizes are undecided (GAPS.md: stat values)",
  "apps/web/src/components/sections/villa/villa-review-form.tsx":
    "Star glyph size and stat value sizes are undecided (GAPS.md)",
  "apps/web/src/components/sections/villa/villa-reviews.tsx":
    "Score numeral, star glyphs and price suffix are undecided (GAPS.md)",
}

const RAW_CONTROL: Exceptions = {
  "apps/web/src/components/sections/villa/villa-booking-calendar.tsx":
    "Day cells are grid hit areas carrying price and range fills, not a button style",
  "apps/web/src/components/sections/villa/villa-booking.tsx":
    "Date trigger is a full-width field row, not a button style",
  "apps/web/src/components/sections/villa/villa-gallery-bento.tsx":
    "Photo tiles are full-bleed image hit areas, not a button style",
  "apps/web/src/components/sections/villa/villa-lightbox.tsx":
    "Photo tiles are full-bleed image hit areas, not a button style",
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
// Tailwind's own size steps (14px text-sm, 12px text-xs…) and rem sizes sit off
// the --text-* scale too. Checked on the primitives and the back-office; the
// public site still has some (GAPS.md: headline scale, stat values).
const BUILTIN_SIZE = /\btext-(?:xs|sm|base|lg|[2-9]?xl)\b|text-\[\d*\.?\d+rem\]/u

const IOS_FOCUS_ZOOM = "16px text-base below md stops iOS Safari zooming the page on focus"

const BUILTIN_SIZE_IN_PRIMITIVES: Exceptions = {
  "apps/web/src/components/ui/input.tsx": IOS_FOCUS_ZOOM,
  "apps/web/src/components/ui/textarea.tsx": IOS_FOCUS_ZOOM,
}
const PUBLIC_ROLE =
  /\btext-(?:micro|label-sm|label|button|small|body|lead|title-sm|title-lg|title)(?![\w-])/u

const PUBLIC_ROLE_IN_ADMIN: Exceptions = {
  "apps/web/src/components/admin/reviews/add-review-dialog.tsx":
    "The star picker's glyphs are sized like icons, and no admin role is that large",
}
// Form controls and switches come from components/ui (ui-sdk wrappers).
const RAW_CONTROL_TAG = /<(?:button|input|label|select|textarea)\b|role="switch"/u

describe("typography", () => {
  test("sizes and caps tracking come from the --text-* roles", () => {
    expect(offendersOf(OFF_SCALE, OFF_SCALE_TEXT, webSources)).toEqual([])
  })

  test("every off-scale exception is still needed", () => {
    expect(staleExceptions(OFF_SCALE, OFF_SCALE_TEXT)).toEqual([])
  })

  const primitivesAndAdmin = webSources.filter((file) =>
    ["/components/ui/", "/components/admin/", "/routes/admin"].some((dir) => file.includes(dir)),
  )

  test("components/ui and the admin use the --text-* roles, not Tailwind's built-in sizes", () => {
    expect(offendersOf(BUILTIN_SIZE, BUILTIN_SIZE_IN_PRIMITIVES, primitivesAndAdmin)).toEqual([])
  })

  test("every built-in size exception is still needed", () => {
    expect(staleExceptions(BUILTIN_SIZE, BUILTIN_SIZE_IN_PRIMITIVES)).toEqual([])
  })

  const admin = primitivesAndAdmin.filter((file) => !file.includes("/components/ui/"))

  test("the admin uses the admin roles, not the public site's", () => {
    expect(offendersOf(PUBLIC_ROLE, PUBLIC_ROLE_IN_ADMIN, admin)).toEqual([])
  })

  test("every public role exception is still needed", () => {
    expect(staleExceptions(PUBLIC_ROLE, PUBLIC_ROLE_IN_ADMIN)).toEqual([])
  })
})

describe("controls", () => {
  const consumers = webSources.filter((file) => !file.includes("/components/ui/"))

  test("go through the components/ui wrappers, not raw <button>, <input>, <label>, <select>, <textarea> or role=switch", () => {
    expect(offendersOf(RAW_CONTROL_TAG, RAW_CONTROL, consumers)).toEqual([])
  })

  test("every raw control exception is still needed", () => {
    expect(staleExceptions(RAW_CONTROL_TAG, RAW_CONTROL)).toEqual([])
  })
})

describe("design-system exceptions", () => {
  test("give a reason", () => {
    const short = Object.entries({
      ...OFF_SCALE_TEXT,
      ...RAW_CONTROL,
      ...BUILTIN_SIZE_IN_PRIMITIVES,
      ...PUBLIC_ROLE_IN_ADMIN,
    })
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
