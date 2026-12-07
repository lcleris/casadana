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
