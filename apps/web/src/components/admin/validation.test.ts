import { expect, test } from "bun:test"

import {
  amountError,
  emailError,
  nightsError,
  pastArrivalError,
  seasonDatesError,
  seasonRuleDraftError,
  stayDatesError,
} from "./validation"

test("a departure on or before the arrival is refused, a later one is not", () => {
  expect(stayDatesError("2027-01-04", "2027-01-03")).toBe("Le départ doit être après l'arrivée.")
  expect(stayDatesError("2027-01-04", "2027-01-04")).toBe("Le départ doit être après l'arrivée.")
  expect(stayDatesError("2027-01-04", "2027-01-05")).toBeUndefined()
})

test("an unfilled date is left to the required rule", () => {
  expect(stayDatesError("", "2027-01-05")).toBeUndefined()
  expect(stayDatesError("2027-01-04", "")).toBeUndefined()
})

test("an arrival before today's UTC date is refused, today and later are not", () => {
  expect(pastArrivalError("2026-12-06", "2026-12-07")).toBe(
    "L'arrivée ne peut pas être avant aujourd'hui.",
  )
  expect(pastArrivalError("2026-12-07", "2026-12-07")).toBeUndefined()
  expect(pastArrivalError("2026-12-08", "2026-12-07")).toBeUndefined()
  expect(pastArrivalError("", "2026-12-07")).toBeUndefined()
})

test("a season rule may end the day it starts but not before", () => {
  expect(seasonDatesError("2027-07-01", "2027-07-01")).toBeUndefined()
  expect(seasonDatesError("2027-07-01", "2027-06-30")).toBe(
    "La date de fin ne peut pas être avant la date de début.",
  )
  expect(seasonDatesError("", "2027-06-30")).toBe("Indiquez la date de début et la date de fin.")
})

test("an amount must be filled, a number and not negative", () => {
  expect(amountError("", true)).toBe("Indiquez un montant.")
  expect(amountError("  ", false)).toBe("Indiquez un montant.")
  expect(amountError("abc", true)).toBe("Entrez un nombre.")
  expect(amountError("-5", true)).toBe("Le montant ne peut pas être négatif.")
  expect(amountError("180.5", false)).toBeUndefined()
})

test("zero is a valid fee but not a valid nightly price", () => {
  expect(amountError("0", true)).toBeUndefined()
  expect(amountError("0", false)).toBe("Le montant doit être supérieur à 0.")
})

test("a minimum stay is a whole number of nights, at least one", () => {
  expect(nightsError("")).toBe("Indiquez un nombre de nuits.")
  expect(nightsError("1.5")).toContain("nombre entier")
  expect(nightsError("0")).toContain("au moins 1")
  expect(nightsError("abc")).toContain("nombre entier")
  expect(nightsError("3")).toBeUndefined()
})

test("an e-mail needs an at sign and a domain", () => {
  expect(emailError("claire@example.com")).toBeUndefined()
  expect(emailError("claire@example")).toContain("adresse e-mail valide")
  expect(emailError("")).toContain("adresse e-mail valide")
})

test("a season rule draft is refused until it has a name, a period and a price", () => {
  const draft = { label: "Pâques", start: "2027-03-26", end: "2027-04-05", price: "210" }
  expect(seasonRuleDraftError(draft)).toBeUndefined()
  expect(seasonRuleDraftError({ ...draft, label: "  " })).toBe("Donnez un nom à la règle.")
  expect(seasonRuleDraftError({ ...draft, start: "" })).toBe(
    "Indiquez la date de début et la date de fin.",
  )
  expect(seasonRuleDraftError({ ...draft, end: "2027-03-01" })).toBe(
    "La date de fin ne peut pas être avant la date de début.",
  )
  expect(seasonRuleDraftError({ ...draft, price: "" })).toBe("Indiquez un montant.")
  expect(seasonRuleDraftError({ ...draft, price: "0" })).toBe("Le montant doit être supérieur à 0.")
})
