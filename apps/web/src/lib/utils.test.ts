import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import path from "node:path"

import { cn, TEXT_ROLES } from "./utils"

test("cn keeps a type role next to a text color", () => {
  expect(cn("text-label text-primary")).toBe("text-label text-primary")
  expect(cn("text-sm", "text-admin")).toBe("text-admin")
})

test("TEXT_ROLES lists exactly the --text-* roles in globals.css", () => {
  const css = readFileSync(path.join(import.meta.dir, "../globals.css"), "utf-8")
  const declared = [...css.matchAll(/^\s*--text-(?<role>[a-z]+(?:-[a-z]+)*):/gmu)].map(
    (match) => match.groups?.role,
  )
  expect(new Set(declared)).toEqual(new Set(TEXT_ROLES))
})
