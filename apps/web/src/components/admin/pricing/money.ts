// The API stores every amount in cents; every money field on this screen is in
// euros. Convert here and nowhere else.

export function centsToEuros(cents: number): number {
  return cents / 100
}

/** A blank field (null) reads as 0 rather than submitting NaN. */
export function eurosToCents(euros: number | null): number {
  return euros === null ? 0 : Math.round(euros * 100)
}
