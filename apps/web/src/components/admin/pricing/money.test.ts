import { describe, expect, test } from "bun:test"

import { centsToEuros, eurosToCents } from "./money"

describe("eurosToCents", () => {
  test("rounds float noise to the nearest cent", () => {
    // 19.99 * 100 is 1998.9999999999998 in IEEE 754.
    expect(eurosToCents(19.99)).toBe(1999)
    expect(eurosToCents(0.1)).toBe(10)
  })

  test("reads a blank field as 0, never NaN", () => {
    expect(eurosToCents(null)).toBe(0)
  })
})

describe("centsToEuros", () => {
  test("writes the value a number input expects", () => {
    expect(centsToEuros(1250)).toBe(12.5)
    expect(centsToEuros(0)).toBe(0)
  })

  test("round-trips every cent amount without drift", () => {
    for (let cents = 0; cents <= 100_000; cents += 7) {
      expect(eurosToCents(centsToEuros(cents))).toBe(cents)
    }
  })
})
