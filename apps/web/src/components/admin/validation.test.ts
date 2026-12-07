import { expect, test } from "bun:test"

import { amountError, emailError, seasonDatesError, stayDatesError } from "./validation"

test("a departure on or before the arrival is refused, a later one is not", () => {
  expect(stayDatesError("2027-01-04", "2027-01-03")).toBe("Le départ doit être après l'arrivée.")
  expect(stayDatesError("2027-01-04", "2027-01-04")).toBe("Le départ doit être après l'arrivée.")
  expect(stayDatesError("2027-01-04", "2027-01-05")).toBeUndefined()
})

test("an unfilled date is left to the required rule", () => {
  expect(stayDatesError("", "2027-01-05")).toBeUndefined()
  expect(stayDatesError("2027-01-04", "")).toBeUndefined()
})

test("a season rule may end the day it starts but not before", () => {
  expect(seasonDatesError("2027-07-01", "2027-07-01")).toBeUndefined()
  expect(seasonDatesError("2027-07-01", "2027-06-30")).toBe(
    "La date de fin ne peut pas être avant la date de début.",
  )
  expect(seasonDatesError("", "2027-06-30")).toBe("Indiquez la date de début et la date de fin.")
})

test("an amount below its minimum or not a number is refused", () => {
  expect(amountError("-5", 0)).toBe("Le montant ne peut pas être négatif.")
  expect(amountError("0", 0)).toBeUndefined()
  expect(amountError("0", 1)).toBe("Indiquez au moins 1.")
  expect(amountError("abc", 0)).toBe("Entrez un nombre.")
  expect(amountError("180.5", 0)).toBeUndefined()
})

test("an e-mail needs an at sign and a domain", () => {
  expect(emailError("claire@example.com")).toBeUndefined()
  expect(emailError("claire@example")).toContain("adresse e-mail valide")
  expect(emailError("")).toContain("adresse e-mail valide")
})
