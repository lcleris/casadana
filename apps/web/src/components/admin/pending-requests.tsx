import { useQuery } from "@tanstack/react-query"

import { requestFacts } from "@/components/admin/booking-status"
import { TRANSITIONS } from "@/components/admin/booking-transitions"
import { formatStay } from "@/components/admin/dates"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { EmptyState } from "@/components/admin/ui/empty-state"
import type { Property } from "@/components/admin/ui/property"
import { QueryBody } from "@/components/admin/ui/query-body"
import { CONFLICT_HINT, useBookingActions } from "@/components/admin/use-booking-actions"
import { Button } from "@/components/ui/button"
import { orpc } from "@/lib/orpc"

// The API's page size ceiling.
const MAX_LISTED = 100

export default function PendingRequests({ property }: { property: Property }) {
  const query = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "pending", limit: MAX_LISTED },
    }),
  )
  const bookings = query.data?.bookings ?? []
  const { request, isBusy, approvalBlocked, dialog } = useBookingActions(property, bookings)

  return (
    <AdminCard
      title={query.data === undefined ? "À traiter" : `À traiter (${query.data.total})`}
      sub="Demandes en attente de votre réponse. Le voyageur est prévenu par e-mail."
      flush
      className="mb-5"
    >
      <QueryBody query={query} subject="les demandes en attente">
        {bookings.length === 0 ? (
          <EmptyState message="Aucune demande en attente." />
        ) : (
          <ul>
            {bookings.map((b) => {
              const blocked = approvalBlocked(b)
              return (
                <li
                  key={b.id}
                  className="border-outline-variant flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-5 py-4 last:border-0 max-md:px-4"
                >
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="text-on-surface text-admin font-semibold break-words">
                      {b.guest_name}
                    </p>
                    <p className="text-on-surface text-admin mt-0.5">
                      {formatStay(b.check_in, b.check_out)}
                    </p>
                    <p className="text-on-surface-variant text-admin-meta mt-0.5">
                      {requestFacts(b).join(" · ")}
                    </p>
                    <p className="text-on-surface-variant text-admin-meta mt-0.5 break-all">
                      {b.guest_email}
                    </p>
                    {blocked && (
                      <p className="text-error text-admin-meta mt-1.5">{CONFLICT_HINT}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2 max-md:w-full">
                    <Button
                      type="button"
                      disabled={blocked || isBusy(b)}
                      aria-label={TRANSITIONS.approved.name(b)}
                      className="max-md:h-11 max-md:flex-1"
                      onClick={() => {
                        request({ booking: b, target: "approved" })
                      }}
                    >
                      {TRANSITIONS.approved.label}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy(b)}
                      aria-label={TRANSITIONS.rejected.name(b)}
                      className="max-md:h-11 max-md:flex-1"
                      onClick={() => {
                        request({ booking: b, target: "rejected" })
                      }}
                    >
                      {TRANSITIONS.rejected.label}
                    </Button>
                  </div>
                </li>
              )
            })}
            {query.data !== undefined && query.data.total > bookings.length && (
              <li className="text-on-surface-variant text-admin-meta px-5 py-3 max-md:px-4">
                {bookings.length} demandes affichées sur {query.data.total}. Le filtre « En attente
                » les montre toutes.
              </li>
            )}
          </ul>
        )}
      </QueryBody>
      {dialog}
    </AdminCard>
  )
}
