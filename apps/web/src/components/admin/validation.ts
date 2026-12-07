export const REQUIRED = "Ce champ est obligatoire."
const INVALID_EMAIL = "Entrez une adresse e-mail valide, par exemple nom@exemple.fr."

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u

export function emailError(value: string): string | undefined {
  return EMAIL.test(value.trim()) ? undefined : INVALID_EMAIL
}

/** A stay needs at least one night: departure strictly after arrival. */
export function stayDatesError(checkIn: string, checkOut: string): string | undefined {
  if (checkIn === "" || checkOut === "") {
    return undefined
  }
  return checkOut > checkIn ? undefined : "Le départ doit être après l'arrivée."
}

/** The UTC date, the day the API compares an arrival against. */
export const utcToday = () => new Date().toISOString().slice(0, 10)

/** The API refuses an arrival before today's UTC date. */
export function pastArrivalError(checkIn: string, today: string): string | undefined {
  return checkIn !== "" && checkIn < today
    ? "L'arrivée ne peut pas être avant aujourd'hui."
    : undefined
}

/** A season rule is inclusive, so it may start and end on the same day. */
export function seasonDatesError(start: string, end: string): string | undefined {
  if (start === "" || end === "") {
    return "Indiquez la date de début et la date de fin."
  }
  return end >= start ? undefined : "La date de fin ne peut pas être avant la date de début."
}

/**
 * Money fields. A night's price must be above zero: the API accepts 0, but a
 * free night is a slip, not a price. Fees may be 0, a villa can charge none,
 * though the owner has to type it rather than leave the field blank.
 */
export function amountError(value: string, allowZero: boolean): string | undefined {
  if (value.trim() === "") {
    return "Indiquez un montant."
  }
  const amount = Number(value)
  if (!Number.isFinite(amount)) {
    return "Entrez un nombre."
  }
  if (amount < 0) {
    return "Le montant ne peut pas être négatif."
  }
  return amount === 0 && !allowZero ? "Le montant doit être supérieur à 0." : undefined
}

export function nightsError(value: string): string | undefined {
  if (value.trim() === "") {
    return "Indiquez un nombre de nuits."
  }
  const nights = Number(value)
  return Number.isInteger(nights) && nights >= 1
    ? undefined
    : "Indiquez un nombre entier de nuits, au moins 1."
}

interface SeasonRuleDraft {
  label: string
  start: string
  end: string
  price: string
}

/** A new season rule is only created once it has a name, a valid period and a price. */
export function seasonRuleDraftError({ label, start, end, price }: SeasonRuleDraft) {
  if (label.trim() === "") {
    return "Donnez un nom à la règle."
  }
  return seasonDatesError(start, end) ?? amountError(price, false)
}
