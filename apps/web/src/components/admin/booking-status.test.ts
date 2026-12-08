import { expect, test } from "bun:test"

import type { BookingResponse } from "@casa-dana/contract/bookings"

import { parseBookingStatus, requestFacts } from "./booking-status"

const claire: BookingResponse = {
  id: "22222222-2222-4222-8222-000000000001",
  guest_name: "Claire Martin",
  guest_email: "claire.martin@example.com",
  check_in: "2027-01-04",
  check_out: "2027-01-11",
  adults: 3,
  children: 1,
  source: "airbnb",
  status: "pending",
  villa_slug: "casadana",
  created_at: "2026-11-20T09:00:00Z",
}

test("a request lists its nights, guests and source", () => {
  expect(requestFacts(claire)).toEqual(["7 nuits", "4 voyageurs", "Airbnb"])
})

test("what the booking does not carry is left out, not guessed", () => {
  const sparse = { ...claire, adults: undefined, children: undefined, source: undefined }
  expect(requestFacts(sparse)).toEqual(["7 nuits"])
  expect(requestFacts({ ...claire, adults: 1, children: 0 })[1]).toBe("1 voyageur")
})

test("the status filter accepts a known status and ignores anything else", () => {
  expect(parseBookingStatus("approved")).toBe("approved")
  expect(parseBookingStatus("archived")).toBeUndefined()
  expect(parseBookingStatus(["paid"])).toBeUndefined()
  expect(parseBookingStatus(undefined)).toBeUndefined()
})
