import type { BookingResponse, BookingSource, BookingStatus } from "@casa-dana/contract/bookings"

import { formatNights, nightCount } from "./dates"

// The API enums stay on the wire in English (pending / approved / …); these
// maps are display-only, for the French dashboard.
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "En attente",
  approved: "Approuvée",
  paid: "Payée",
  rejected: "Refusée",
  cancelled: "Annulée",
}

export const BOOKING_SOURCE_LABELS: Record<BookingSource, string> = {
  direct: "Direct",
  airbnb: "Airbnb",
  booking_com: "Booking.com",
}

/** The order of the filter tiles, from what needs an answer to what is over. */
export const BOOKING_STATUSES: Array<BookingStatus> = [
  "pending",
  "approved",
  "paid",
  "rejected",
  "cancelled",
]

export function parseBookingStatus(value: unknown): BookingStatus | undefined {
  return BOOKING_STATUSES.find((status) => status === value)
}

/** What an owner weighs before answering: length, party size and where it came from. */
export function requestFacts(b: BookingResponse): Array<string> {
  const nights = nightCount(b.check_in, b.check_out)
  const guests = (b.adults ?? 0) + (b.children ?? 0)
  return [
    ...(nights === null ? [] : [formatNights(nights)]),
    ...(guests === 0 ? [] : [`${guests} ${guests === 1 ? "voyageur" : "voyageurs"}`]),
    ...(b.source === undefined ? [] : [BOOKING_SOURCE_LABELS[b.source]]),
  ]
}
