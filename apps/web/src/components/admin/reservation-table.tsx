import type { BookingResponse, BookingStatus } from "@casa-dana/contract/bookings"
import { Trash2 } from "lucide-react"

import { BOOKING_SOURCE_LABELS, BOOKING_STATUS_LABELS } from "@/components/admin/booking-status"
import { NEXT_TRANSITIONS, TRANSITIONS } from "@/components/admin/booking-transitions"
import { formatStay } from "@/components/admin/dates"
import type { Property } from "@/components/admin/ui/property"
import { CONFLICT_HINT, useBookingActions } from "@/components/admin/use-booking-actions"
import { Button } from "@/components/ui/button"

const STATUS_BADGE_CLASSES: Record<BookingStatus, string> = {
  pending: "bg-secondary-container text-on-secondary-container",
  approved: "bg-primary-container text-on-primary",
  paid: "bg-primary text-on-primary",
  rejected: "bg-error-container text-on-error-container",
  cancelled: "bg-surface-container-high text-on-surface-variant",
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

interface ReservationTableProps {
  bookings: Array<BookingResponse>
  property: Property
  statusFilter?: BookingStatus
  /** Set when the requests block above already holds Approuver and Refuser for pending rows. */
  requestsAbove?: boolean
}

export default function ReservationTable({
  bookings,
  property,
  statusFilter,
  requestsAbove = false,
}: ReservationTableProps) {
  const { request, isBusy, approvalBlocked, dialog } = useBookingActions(property, bookings)

  const shownTransitions = (b: BookingResponse) =>
    requestsAbove && b.status === "pending" ? ["cancelled" as const] : NEXT_TRANSITIONS[b.status]

  const transitionButtons = (b: BookingResponse, className?: string) =>
    shownTransitions(b).map((next) => {
      const disabled = next === "approved" && approvalBlocked(b)
      return (
        <Button
          key={next}
          type="button"
          variant="outline"
          size="xs"
          className={className}
          disabled={disabled || isBusy(b)}
          title={disabled ? CONFLICT_HINT : undefined}
          aria-label={TRANSITIONS[next].name(b)}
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
      disabled={isBusy(b)}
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
        {statusFilter === undefined
          ? "Aucune réservation pour le moment — les demandes « Demander à réserver » envoyées depuis le site public arriveront ici."
          : `Aucune réservation « ${BOOKING_STATUS_LABELS[statusFilter]} ».`}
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
                <p className="text-on-surface-variant text-admin-meta mt-0.5 break-all">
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
            {b.status === "pending" && !requestsAbove && approvalBlocked(b) && (
              <p className="text-error text-admin-meta mt-2">{CONFLICT_HINT}</p>
            )}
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
                  <p className="text-on-surface-variant text-admin-meta mt-0.5">{b.guest_email}</p>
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
      {dialog}
    </div>
  )
}
