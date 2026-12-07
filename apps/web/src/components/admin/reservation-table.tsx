import type { BookingResponse, BookingStatus } from "@casa-dana/contract/bookings"
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query"
import type { MutationKey } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { useState } from "react"

import { BOOKING_SOURCE_LABELS, BOOKING_STATUS_LABELS } from "@/components/admin/booking-status"
import {
  NEXT_TRANSITIONS,
  TRANSITIONS,
  deleteConfirmation,
} from "@/components/admin/booking-transitions"
import type { Confirmation, TransitionTarget } from "@/components/admin/booking-transitions"
import { formatStay } from "@/components/admin/dates"
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"

// Half-open interval overlap, matching the backend's own conflict check
// (check_in < other.check_out AND check_out > other.check_in). ISO
// "YYYY-MM-DD" strings compare correctly with plain string operators.
function datesOverlap(aIn: string, aOut: string, bIn: string, bOut: string): boolean {
  return aIn < bOut && aOut > bIn
}

const STATUS_BADGE_CLASSES: Record<BookingStatus, string> = {
  pending: "bg-secondary-container text-on-secondary-container",
  approved: "bg-primary-container text-on-primary",
  paid: "bg-primary text-on-primary",
  rejected: "bg-error-container text-on-error-container",
  cancelled: "bg-surface-container-high text-on-surface-variant",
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

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`text-admin-meta inline-flex items-center rounded-full px-2.5 py-1 font-semibold ${STATUS_BADGE_CLASSES[status]}`}
    >
      {BOOKING_STATUS_LABELS[status] ?? status}
    </span>
  )
}

function sourceLabel(b: BookingResponse): string {
  return b.source ? (BOOKING_SOURCE_LABELS[b.source] ?? b.source) : "—"
}

interface PendingAction {
  booking: BookingResponse
  target: TransitionTarget | "delete"
}

function confirmationFor({ booking, target }: PendingAction): Confirmation | undefined {
  return target === "delete" ? deleteConfirmation(booking) : TRANSITIONS[target].confirm?.(booking)
}

interface ReservationTableProps {
  bookings: Array<BookingResponse>
  property: "casadana" | "casacasay"
}

export default function ReservationTable({ bookings, property }: ReservationTableProps) {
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
      input: {
        villa_slug: property,
        status: "approved",
        limit: 100,
      },
    }),
  )
  const { data: paidData } = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "paid", limit: 100 },
    }),
  )
  const confirmedBookings = [...(approvedData?.bookings ?? []), ...(paidData?.bookings ?? [])]

  const conflictingApproval = (b: BookingResponse): boolean =>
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
      onSuccess: (_data, { id, status }) => {
        const booking = guestOf(id)
        if (booking !== undefined) {
          toast(TRANSITIONS[status].done(booking))
        }
        void queryClient.invalidateQueries({ queryKey: bookingsQueryKey })
      },
      onError: () => {
        toast("Impossible de mettre à jour le statut")
      },
    }),
  )

  const { mutate: deleteBooking } = useMutation(
    orpc.bookings.delete.mutationOptions({
      onSuccess: (_data, { id }) => {
        const booking = guestOf(id)
        if (booking !== undefined) {
          toast(`Réservation de ${booking.guest_name} supprimée`)
        }
        void queryClient.invalidateQueries({ queryKey: bookingsQueryKey })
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

  const transitionButtons = (b: BookingResponse, className?: string) =>
    NEXT_TRANSITIONS[b.status].map((next) => {
      const disabled = next === "approved" && conflictingApproval(b)
      return (
        <Button
          key={next}
          type="button"
          variant="outline"
          size="xs"
          className={className}
          disabled={disabled || busyIds.has(b.id)}
          title={disabled ? "Ces dates chevauchent une réservation déjà confirmée." : undefined}
          onClick={() => {
            request({ booking: b, target: next })
          }}
        >
          {TRANSITIONS[next].label}
        </Button>
      )
    })

  const deleteButton = (b: BookingResponse, className?: string) => (
    <Button
      type="button"
      onClick={() => {
        request({ booking: b, target: "delete" })
      }}
      disabled={busyIds.has(b.id)}
      aria-label={`Supprimer la réservation de ${b.guest_name}`}
      variant="ghost-destructive"
      size="icon-sm"
      className={className}
    >
      <Trash2 className="size-3.5" />
    </Button>
  )

  if (bookings.length === 0) {
    return (
      <div className="text-on-surface-variant text-admin px-5 py-10 text-center">
        Aucune réservation pour le moment — les demandes « Demander à réserver » envoyées depuis le
        site public arriveront ici.
      </div>
    )
  }

  return (
    <div className="relative">
      <ul className="md:hidden">
        {bookings.map((b) => (
          <li key={b.id} className="border-outline-variant border-b px-4 py-4 last:border-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-on-surface text-admin font-semibold break-words">
                  {b.guest_name}
                </p>
                <p className="text-on-surface-variant mt-0.5 font-mono text-[11px] break-all">
                  {b.guest_email}
                </p>
              </div>
              <div className="shrink-0">
                <StatusBadge status={b.status} />
              </div>
            </div>
            <dl className="text-admin mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
              <div className="col-span-2">
                <dt className="text-on-surface-variant text-admin-caps font-semibold uppercase">
                  Dates
                </dt>
                <dd className="text-on-surface mt-0.5">{formatStay(b.check_in, b.check_out)}</dd>
              </div>
              <div>
                <dt className="text-on-surface-variant text-admin-caps font-semibold uppercase">
                  Voyageurs
                </dt>
                <dd className="text-on-surface mt-0.5">{(b.adults ?? 0) + (b.children ?? 0)}</dd>
              </div>
              <div>
                <dt className="text-on-surface-variant text-admin-caps font-semibold uppercase">
                  Source
                </dt>
                <dd className="text-on-surface mt-0.5">{sourceLabel(b)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-end gap-2">
              <div className="flex flex-1 flex-wrap gap-2">{transitionButtons(b, "h-11 px-4")}</div>
              {deleteButton(b, "size-11")}
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="text-admin w-full min-w-[720px] border-collapse">
          <thead>
            <tr className="border-outline-variant bg-surface-container-low text-on-surface-variant text-admin-caps border-b text-left font-semibold uppercase">
              <th className="px-5 py-2.5">Voyageur</th>
              <th className="px-5 py-2.5">Dates</th>
              <th className="px-5 py-2.5">Voyageurs</th>
              <th className="px-5 py-2.5">Source</th>
              <th className="px-5 py-2.5">Statut</th>
              <th className="px-5 py-2.5">
                <span className="sr-only">Actions</span>
              </th>
              <th className="w-px py-2.5 pr-5">
                <span className="sr-only">Supprimer</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-outline-variant border-b last:border-0">
                <td className="px-5 py-3">
                  <p className="text-on-surface font-semibold">{b.guest_name}</p>
                  <p className="text-on-surface-variant mt-0.5 font-mono text-[11px]">
                    {b.guest_email}
                  </p>
                </td>
                <td className="text-on-surface px-5 py-3 whitespace-nowrap">
                  {formatStay(b.check_in, b.check_out)}
                </td>
                <td className="text-on-surface px-5 py-3">{(b.adults ?? 0) + (b.children ?? 0)}</td>
                <td className="text-on-surface-variant px-5 py-3">{sourceLabel(b)}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {transitionButtons(b)}
                  </div>
                </td>
                <td className="w-px py-3 pr-5">{deleteButton(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
    </div>
  )
}
