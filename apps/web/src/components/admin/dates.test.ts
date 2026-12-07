import { expect, test } from "bun:test"

import { formatDay, formatNights, formatStay, nightCount } from "./dates"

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

test("nights are counted between calendar days, across months and years", () => {
  expect(nightCount("2027-01-04", "2027-01-11")).toBe(7)
  expect(nightCount("2026-12-30", "2027-01-02")).toBe(3)
  expect(nightCount("2027-03-27", "2027-03-29")).toBe(2)
  expect(nightCount("soon", "2027-01-02")).toBeNull()
})

test("one night is singular", () => {
  expect(formatNights(1)).toBe("1 nuit")
  expect(formatNights(7)).toBe("7 nuits")
})
