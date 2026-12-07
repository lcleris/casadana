import type { BookingStatus } from "@casa-dana/contract/bookings"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"

import AddReservationDialog from "@/components/admin/add-reservation-dialog"
import { BOOKING_STATUS_LABELS } from "@/components/admin/booking-status"
import ReservationTable from "@/components/admin/reservation-table"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { AdminPageHeader } from "@/components/admin/ui/admin-page-header"
import { Pager } from "@/components/admin/ui/pager"
import { PROPERTY_LABELS, isProperty } from "@/components/admin/ui/property"
import type { Property } from "@/components/admin/ui/property"
import { PropertySwitch } from "@/components/admin/ui/property-switch"
import { QueryBody } from "@/components/admin/ui/query-body"
import { StatTile } from "@/components/admin/ui/stat-tile"
import { orpc } from "@/lib/orpc"

const STATUSES: Array<BookingStatus> = ["pending", "approved", "rejected", "cancelled", "paid"]
const PAGE_SIZE = 8

interface ReservationsSearch {
  property: Property
  status?: BookingStatus
  page: number
}

function isBookingStatus(value: unknown): value is BookingStatus {
  return typeof value === "string" && (STATUSES as ReadonlyArray<string>).includes(value)
}

function validateReservationsSearch(search: Record<string, unknown>): ReservationsSearch {
  const property = isProperty(search.property) ? search.property : "casadana"
  const status = isBookingStatus(search.status) ? search.status : undefined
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

      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-6">
        <StatTile label="Total" value={totalsAll?.total ?? "—"} />
        {STATUSES.map((s) => (
          <StatTile key={s} label={BOOKING_STATUS_LABELS[s]} value={statusTotals[s] ?? "—"} />
        ))}
      </div>

      <AdminCard title="Toutes les réservations" flush>
        <QueryBody query={query} subject="les réservations">
          <ReservationTable bookings={data?.bookings ?? []} property={property} />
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
