import { expect, test } from "bun:test"

import { formatDay, formatStay } from "./dates"

test("a stay in one month prints the month once", () => {
  expect(formatStay("2027-01-04", "2027-01-11")).toBe("4–11 janv. 2027")
})

test("a stay across years prints both dates in full", () => {
  expect(formatStay("2026-12-20", "2027-01-02")).toBe("20 déc. 2026 – 2 janv. 2027")
})

test("a value that is not a date is printed as is", () => {
  expect(formatStay("soon", "later")).toBe("soon → later")
  expect(formatDay("")).toBe("")
})
