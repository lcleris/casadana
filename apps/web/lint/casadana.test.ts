// oxlint's RuleTester does not run under Bun: lint fixtures through the CLI.
import { expect, test } from "bun:test"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const fixtures = {
  "else-if-chain.ts": "if (a) { f() } else if (b) { g() } else { h() }",
  "handler-arrow.ts": "const handleClick = () => f()",
  "handler-declaration.ts": "function handleClick() { f() }",
  "guard-clauses.ts": "if (a) { f() }\nif (b) { g() }",
  "if-in-else.ts": "if (a) { f() } else { if (b) { g() } }",
  "if-in-if.ts": "if (a) { if (b) { f() } }",
  "if-in-loop-in-if.ts": "function h() { if (a) { for (;;) { if (b) { f() } } } }",
  "if-in-nested-function.ts": "if (a) { const g = () => { if (b) { f() } } }",
}

test("casadana rules flag nested ifs and handler declarations, nothing else", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "no-nested-if-"))
  for (const [name, code] of Object.entries(fixtures)) {
    writeFileSync(path.join(dir, name), code)
  }
  const config = path.join(dir, ".oxlintrc.json")
  writeFileSync(
    config,
    JSON.stringify({
      jsPlugins: [path.join(import.meta.dir, "casadana.ts")],
      categories: { correctness: "off" },
      rules: { "casadana/handler-arrows": "error", "casadana/no-nested-if": "error" },
    }),
  )
  const { stdout } = Bun.spawnSync(["bunx", "oxlint", "-c", config, "-f", "unix", dir])
  const flagged = [...stdout.toString().matchAll(/(?<file>[\w-]+\.ts):\d+:\d+/gu)].map(
    (match) => match.groups?.file,
  )
  expect(flagged.toSorted((a = "", b = "") => a.localeCompare(b))).toEqual([
    "handler-declaration.ts",
    "if-in-else.ts",
    "if-in-if.ts",
    "if-in-loop-in-if.ts",
  ])
})
