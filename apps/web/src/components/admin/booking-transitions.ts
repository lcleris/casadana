import type {
  BookingResponse,
  BookingStatus,
  PatchBookingRequest,
} from "@casa-dana/contract/bookings"

import { formatStayPhrase } from "./dates"

export type TransitionTarget = PatchBookingRequest["status"]

type Stay = Pick<BookingResponse, "guest_name" | "check_in" | "check_out">

export interface Confirmation {
  question: string
  body: string
  confirmLabel: string
}

interface Transition {
  label: string
  /** The button's accessible name, which says whose booking it acts on. */
  name: (booking: Stay) => string
  done: (booking: Stay) => string
  /**
   * Only for transitions the owners cannot take back. Approving is e-mailed
   * too but stays one click: it is the routine answer, and a mistake is fixed
   * by cancelling.
   */
  confirm?: (booking: Stay) => Confirmation
}

const stay = (b: Stay) => `Séjour ${formatStayPhrase(b.check_in, b.check_out)}.`

export const TRANSITIONS: Record<TransitionTarget, Transition> = {
  approved: {
    label: "Approuver",
    name: (b) => `Approuver la demande de ${b.guest_name}`,
    done: (b) => `Demande de ${b.guest_name} approuvée`,
  },
  paid: {
    label: "Marquer payée",
    name: (b) => `Marquer payée la réservation de ${b.guest_name}`,
    done: (b) => `Réservation de ${b.guest_name} marquée payée`,
  },
  rejected: {
    label: "Refuser",
    name: (b) => `Refuser la demande de ${b.guest_name}`,
    done: (b) => `Demande de ${b.guest_name} refusée`,
    confirm: (b) => ({
      question: `Refuser la demande de ${b.guest_name} ?`,
      body: `${stay(b)} ${b.guest_name} recevra un e-mail l'informant du refus.`,
      confirmLabel: "Refuser la demande",
    }),
  },
  cancelled: {
    label: "Annuler le séjour",
    name: (b) => `Annuler le séjour de ${b.guest_name}`,
    done: (b) => `Séjour de ${b.guest_name} annulé`,
    confirm: (b) => ({
      question: `Annuler le séjour de ${b.guest_name} ?`,
      body: `${stay(b)} ${b.guest_name} recevra un e-mail l'informant de l'annulation.`,
      confirmLabel: "Annuler le séjour",
    }),
  },
}

export const NEXT_TRANSITIONS: Record<BookingStatus, Array<TransitionTarget>> = {
  pending: ["approved", "rejected", "cancelled"],
  approved: ["paid", "cancelled"],
  paid: ["cancelled"],
  rejected: [],
  cancelled: [],
}

export function deleteConfirmation(b: Stay): Confirmation {
  return {
    question: `Supprimer la réservation de ${b.guest_name} ?`,
    body: `${stay(b)} Elle disparaît de la liste avec son éventuel avis, sans e-mail au voyageur.`,
    confirmLabel: "Supprimer la réservation",
  }
}
