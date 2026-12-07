import { expect, test } from "bun:test"

import { NEXT_TRANSITIONS, TRANSITIONS, deleteConfirmation } from "./booking-transitions"

const claire = { guest_name: "Claire Martin", check_in: "2027-01-04", check_out: "2027-01-11" }

test("refusing names the guest and the stay and says the guest is e-mailed", () => {
  const confirmation = TRANSITIONS.rejected.confirm?.(claire)
  expect(confirmation).toEqual({
    question: "Refuser la demande de Claire Martin ?",
    body: "Séjour du 4 au 11 janv. 2027. Claire Martin recevra un e-mail l'informant du refus.",
    confirmLabel: "Refuser la demande",
  })
})

test("cancelling a stay across two years prints both dates in full", () => {
  const confirmation = TRANSITIONS.cancelled.confirm?.({
    ...claire,
    check_in: "2026-12-20",
    check_out: "2027-01-02",
  })
  expect(confirmation?.body).toBe(
    "Séjour du 20 déc. 2026 au 2 janv. 2027. Claire Martin recevra un e-mail l'informant de l'annulation.",
  )
  expect(confirmation?.confirmLabel).toBe("Annuler le séjour")
})

test("only refusing and cancelling ask first", () => {
  expect(TRANSITIONS.approved.confirm).toBeUndefined()
  expect(TRANSITIONS.paid.confirm).toBeUndefined()
  expect(TRANSITIONS.rejected.confirm).toBeDefined()
  expect(TRANSITIONS.cancelled.confirm).toBeDefined()
})

test("the toast says what happened to whom", () => {
  expect(TRANSITIONS.rejected.done(claire)).toBe("Demande de Claire Martin refusée")
  expect(TRANSITIONS.approved.done(claire)).toBe("Demande de Claire Martin approuvée")
})

test("the booking-cancel action is not called Annuler, which closes a dialog", () => {
  const labels = Object.values(TRANSITIONS).map((t) => t.label)
  expect(labels).not.toContain("Annuler")
})

test("a closed booking offers no further action", () => {
  expect(NEXT_TRANSITIONS.rejected).toEqual([])
  expect(NEXT_TRANSITIONS.cancelled).toEqual([])
})

test("deleting names the guest too", () => {
  expect(deleteConfirmation(claire).question).toBe("Supprimer la réservation de Claire Martin ?")
})

test("each action button names the guest it acts on", () => {
  expect(TRANSITIONS.approved.name(claire)).toBe("Approuver la demande de Claire Martin")
  expect(TRANSITIONS.rejected.name(claire)).toBe("Refuser la demande de Claire Martin")
  expect(TRANSITIONS.paid.name(claire)).toBe("Marquer payée la réservation de Claire Martin")
  expect(TRANSITIONS.cancelled.name(claire)).toBe("Annuler le séjour de Claire Martin")
})
