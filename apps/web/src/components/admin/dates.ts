// Stay dates are calendar days ("2027-01-04"), so they are read and printed in
// UTC: a local time zone west of UTC would otherwise show the day before.
const STAY_DAY = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" })
const DAY = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" })
const DAY_TIME = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" })

function parse(value: string): Date | null {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** "4–11 janv. 2027", or "20 déc. 2026 – 2 janv. 2027" across months. */
export function formatStay(checkIn: string, checkOut: string): string {
  const start = parse(checkIn)
  const end = parse(checkOut)
  return start && end ? STAY_DAY.formatRange(start, end) : `${checkIn} → ${checkOut}`
}

export function formatDay(timestamp: string): string {
  const date = parse(timestamp)
  return date ? DAY.format(date) : timestamp
}

export function formatDayTime(timestamp: string): string {
  const date = parse(timestamp)
  return date ? DAY_TIME.format(date) : timestamp
}

/** "du 4 au 11 janv. 2027", for a sentence about a stay. */
export function formatStayPhrase(checkIn: string, checkOut: string): string {
  return `du ${formatStay(checkIn, checkOut).replace(/\s*–\s*/u, " au ")}`
}

const DAY_MS = 86_400_000

/** Whole nights between two calendar days, or null when either is not a date. */
export function nightCount(checkIn: string, checkOut: string): number | null {
  const start = parse(checkIn)
  const end = parse(checkOut)
  return start && end ? Math.round((end.getTime() - start.getTime()) / DAY_MS) : null
}

export function formatNights(nights: number): string {
  return `${nights} ${nights === 1 ? "nuit" : "nuits"}`
}
