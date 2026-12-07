import type { BookingStatus } from "@casa-dana/contract/bookings"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"

import AddReservationDialog from "@/components/admin/add-reservation-dialog"
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  parseBookingStatus,
} from "@/components/admin/booking-status"
import PendingRequests from "@/components/admin/pending-requests"
import ReservationTable from "@/components/admin/reservation-table"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { AdminPageHeader } from "@/components/admin/ui/admin-page-header"
import { Pager } from "@/components/admin/ui/pager"
import { PROPERTY_LABELS, isProperty } from "@/components/admin/ui/property"
import type { Property } from "@/components/admin/ui/property"
import { PropertySwitch } from "@/components/admin/ui/property-switch"
import { QueryBody } from "@/components/admin/ui/query-body"
import { StatFilterTile } from "@/components/admin/ui/stat-tile"
import { orpc } from "@/lib/orpc"

const PAGE_SIZE = 8

interface ReservationsSearch {
  property: Property
  status?: BookingStatus
  page: number
}

function validateReservationsSearch(search: Record<string, unknown>): ReservationsSearch {
  const property = isProperty(search.property) ? search.property : "casadana"
  const status = parseBookingStatus(search.status)
  const page = Number(search.page)
  return { property, status, page: Number.isFinite(page) && page >= 1 ? page : 1 }
}

export const Route = createFileRoute("/admin/_authed/reservations")({
  validateSearch: validateReservationsSearch,
  component: ReservationsPage,
})

function ReservationsPage() {
  const { property, status, page } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const query = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status, page, limit: PAGE_SIZE },
      placeholderData: keepPreviousData,
    }),
  )
  const { data } = query
  const { data: totalsAll } = useQuery(
    orpc.bookings.list.queryOptions({ input: { villa_slug: property, limit: 1 } }),
  )
  const statusTotals = useStatusTotals(property)
  const maxPage = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  const goToPage = (nextPage: number) => {
    void navigate({ search: (prev) => ({ ...prev, page: nextPage }) })
  }

  const filterByStatus = (nextStatus: BookingStatus | undefined) => {
    void navigate({ search: (prev) => ({ ...prev, status: nextStatus, page: 1 }) })
  }

  const switchProperty = (nextProperty: Property) => {
    void navigate({ search: (prev) => ({ ...prev, property: nextProperty, page: 1 }) })
  }

  return (
    <div>
      <AdminPageHeader
        title="Réservations"
        description={<>Demandes et séjours confirmés pour {PROPERTY_LABELS[property]}.</>}
        actions={
          <>
            <PropertySwitch value={property} onChange={switchProperty} />
            <AddReservationDialog property={property} />
          </>
        }
      />

      {status !== "pending" && <PendingRequests property={property} />}

      <fieldset className="mb-5 grid min-w-0 grid-cols-2 gap-4 border-0 p-0 md:grid-cols-6">
        <legend className="sr-only">Filtrer les réservations par statut</legend>
        <StatFilterTile
          label="Toutes"
          value={totalsAll?.total ?? "—"}
          pressed={status === undefined}
          onPress={() => {
            filterByStatus(undefined)
          }}
        />
        {BOOKING_STATUSES.map((s) => (
          <StatFilterTile
            key={s}
            label={BOOKING_STATUS_LABELS[s]}
            value={statusTotals[s] ?? "—"}
            pressed={status === s}
            onPress={() => {
              filterByStatus(s)
            }}
          />
        ))}
      </fieldset>

      <AdminCard
        title={
          status === undefined
            ? "Toutes les réservations"
            : `Statut : ${BOOKING_STATUS_LABELS[status]}`
        }
        flush
      >
        <QueryBody query={query} subject="les réservations">
          <ReservationTable
            bookings={data?.bookings ?? []}
            property={property}
            statusFilter={status}
            requestsAbove={status !== "pending"}
          />
        </QueryBody>
        <Pager page={page} maxPage={maxPage} onPageChange={goToPage} />
      </AdminCard>
    </div>
  )
}

function useStatusTotals(property: Property): Partial<Record<BookingStatus, number>> {
  const pendingQuery = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "pending", limit: 1 },
    }),
  )
  const approvedQuery = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "approved", limit: 1 },
    }),
  )
  const rejectedQuery = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "rejected", limit: 1 },
    }),
  )
  const cancelledQuery = useQuery(
    orpc.bookings.list.queryOptions({
      input: { villa_slug: property, status: "cancelled", limit: 1 },
    }),
  )
  const paidQuery = useQuery(
    orpc.bookings.list.queryOptions({ input: { villa_slug: property, status: "paid", limit: 1 } }),
  )
  return {
    pending: pendingQuery.data?.total,
    approved: approvedQuery.data?.total,
    rejected: rejectedQuery.data?.total,
    cancelled: cancelledQuery.data?.total,
    paid: paidQuery.data?.total,
  }
}
