export const REQUIRED = "Ce champ est obligatoire."
export const INVALID_EMAIL = "Entrez une adresse e-mail valide, par exemple nom@exemple.fr."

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

/** A season rule is inclusive, so it may start and end on the same day. */
export function seasonDatesError(start: string, end: string): string | undefined {
  if (start === "" || end === "") {
    return "Indiquez la date de début et la date de fin."
  }
  return end >= start ? undefined : "La date de fin ne peut pas être avant la date de début."
}

/** A number field that can be blank, negative or text on a text-like input. */
export function amountError(value: string, min: number): string | undefined {
  const amount = Number(value)
  if (!Number.isFinite(amount)) {
    return "Entrez un nombre."
  }
  if (amount >= min) {
    return undefined
  }
  return min > 0 ? `Indiquez au moins ${min}.` : "Le montant ne peut pas être négatif."
}
