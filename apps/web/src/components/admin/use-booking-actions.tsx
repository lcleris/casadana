import type { BookingResponse } from "@casa-dana/contract/bookings"
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query"
import type { MutationKey } from "@tanstack/react-query"
import { useState } from "react"

import { TRANSITIONS, deleteConfirmation } from "@/components/admin/booking-transitions"
import type { Confirmation, TransitionTarget } from "@/components/admin/booking-transitions"
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog"
import type { Property } from "@/components/admin/ui/property"
import { toast } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"

export const CONFLICT_HINT = "Ces dates chevauchent une réservation déjà confirmée."

// Half-open interval overlap, matching the backend's own conflict check
// (check_in < other.check_out AND check_out > other.check_in). ISO
// "YYYY-MM-DD" strings compare correctly with plain string operators.
function datesOverlap(aIn: string, aOut: string, bIn: string, bOut: string): boolean {
  return aIn < bOut && aOut > bIn
}

// A row is locked while its own request is in flight, so a double click cannot
// send the same change twice.
function usePendingIds(mutationKey: MutationKey): Array<string> {
  return useMutationState({
    filters: { mutationKey, status: "pending" },
    select: ({ state: { variables } }) =>
      typeof variables === "object" && variables !== null && "id" in variables
        ? String(variables.id)
        : "",
  })
}

interface PendingAction {
  booking: BookingResponse
  target: TransitionTarget | "delete"
}

function confirmationFor({ booking, target }: PendingAction): Confirmation | undefined {
  return target === "delete" ? deleteConfirmation(booking) : TRANSITIONS[target].confirm?.(booking)
}

/**
 * Status changes and deletion for a list of bookings, shared by every list on
 * the reservations page. Render `dialog` once next to the list.
 */
export function useBookingActions(property: Property, bookings: Array<BookingResponse>) {
  const queryClient = useQueryClient()
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  // Invalidate at the endpoint prefix (not the exact page/limit key) so this
  // also refreshes the stat row's separate limit:1 queries, not just this page.
  const bookingsQueryKey = orpc.bookings.list.key()

  // Fetched independently of pagination so "Approve" is disabled for a
  // conflict even when the confirmed booking it collides with sits on a
  // different page. Mirrors the backend's own approve-time conflict check
  // (booking/service.go's TransitionStatus) as a proactive UI hint — the
  // backend's check is the authoritative guard either way.
  const { data: approvedData } = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "approved", limit: 100 },
    }),
  )
  const { data: paidData } = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "paid", limit: 100 },
    }),
  )
  const confirmedBookings = [...(approvedData?.bookings ?? []), ...(paidData?.bookings ?? [])]

  const approvalBlocked = (b: BookingResponse): boolean =>
    confirmedBookings.some(
      (other) =>
        other.id !== b.id && datesOverlap(b.check_in, b.check_out, other.check_in, other.check_out),
    )

  // The toasts name the guest, so they are built here from the mutation's
  // variables rather than in a per-call onSuccess: TanStack drops that one when
  // another mutate starts on the same hook before the first settles.
  const guestOf = (id: string) => bookings.find((b) => b.id === id)

  const { mutate: patchStatus } = useMutation(
    orpc.bookings.patch.mutationOptions({
      onSuccess: async (_data, { id, status }) => {
        const booking = guestOf(id)
        if (booking !== undefined) {
          toast(TRANSITIONS[status].done(booking))
        }
        await queryClient.invalidateQueries({ queryKey: bookingsQueryKey })
      },
      onError: () => {
        toast("Impossible de mettre à jour le statut")
      },
    }),
  )

  const { mutate: deleteBooking } = useMutation(
    orpc.bookings.delete.mutationOptions({
      onSuccess: async (_data, { id }) => {
        const booking = guestOf(id)
        if (booking !== undefined) {
          toast(`Réservation de ${booking.guest_name} supprimée`)
        }
        await queryClient.invalidateQueries({ queryKey: bookingsQueryKey })
      },
      onError: () => {
        toast("Impossible de supprimer la réservation")
      },
    }),
  )

  const busyIds = new Set([
    ...usePendingIds(orpc.bookings.patch.mutationKey()),
    ...usePendingIds(orpc.bookings.delete.mutationKey()),
  ])

  const run = ({ booking, target }: PendingAction) => {
    if (target === "delete") {
      deleteBooking({ id: booking.id })
    } else {
      patchStatus({ id: booking.id, status: target })
    }
  }

  const request = (action: PendingAction) => {
    if (confirmationFor(action) === undefined) {
      run(action)
    } else {
      setPendingAction(action)
    }
  }

  const confirmation = pendingAction === null ? undefined : confirmationFor(pendingAction)

  const dialog = (
    <ConfirmDialog
      open={confirmation !== undefined}
      question={confirmation?.question ?? ""}
      body={confirmation?.body}
      confirmLabel={confirmation?.confirmLabel}
      onConfirm={() => {
        if (pendingAction !== null) {
          run(pendingAction)
        }
      }}
      onOpenChange={(open) => {
        if (!open) {
          setPendingAction(null)
        }
      }}
    />
  )

  return { request, isBusy: (b: BookingResponse) => busyIds.has(b.id), approvalBlocked, dialog }
}
