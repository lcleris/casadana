import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import type { ComponentProps } from "react"

import HistoryTable from "@/components/admin/history/history-table"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { AdminPageHeader } from "@/components/admin/ui/admin-page-header"
import { EmptyState } from "@/components/admin/ui/empty-state"
import { Pager } from "@/components/admin/ui/pager"
import { isProperty } from "@/components/admin/ui/property"
import type { Property } from "@/components/admin/ui/property"
import { PropertySwitch } from "@/components/admin/ui/property-switch"
import { StatRow, StatTile } from "@/components/admin/ui/stat-tile"
import { orpc } from "@/lib/orpc"

// The activity log is denser and less scannable than the other screens, so it
// pages 20 at a time — the API's own default (max 100).
const PAGE_SIZE = 20

interface HistorySearch {
  property: Property
  page: number
}

function validateHistorySearch(search: Record<string, unknown>): HistorySearch {
  const property = isProperty(search.property) ? search.property : "casadana"
  const page = Number(search.page)
  return { property, page: Number.isFinite(page) && page >= 1 ? page : 1 }
}

export const Route = createFileRoute("/admin/_authed/history")({
  validateSearch: validateHistorySearch,
  component: HistoryPage,
})

interface HistoryBodyProps {
  isError: boolean
  isPending: boolean
  events: ComponentProps<typeof HistoryTable>["events"]
}

function HistoryBody({ isError, isPending, events }: HistoryBodyProps) {
  if (isError) {
    return <EmptyState message="Impossible de charger le journal d'activité." />
  }
  if (isPending) {
    return <EmptyState message="Chargement de l'activité…" />
  }
  if (events.length === 0) {
    return <EmptyState message="Aucune activité pour le moment." />
  }
  return <HistoryTable events={events} />
}

function HistoryPage() {
  const { property, page } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const { data, isPending, isError } = useQuery(
    orpc.history.list.queryOptions({
      input: { villa_slug: property, page, limit: PAGE_SIZE },
      placeholderData: keepPreviousData,
    }),
  )
  const events = data?.events ?? []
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
        title="Historique"
        description={<>Journal de toutes les modifications faites dans ce tableau de bord.</>}
        actions={<PropertySwitch value={property} onChange={switchProperty} />}
      />

      <StatRow>
        <StatTile label="Total des événements" value={data?.total ?? 0} />
      </StatRow>

      <AdminCard
        title="Journal d'activité"
        sub="Du plus récent au plus ancien — chaque changement de réservation, tarif, avis ou propriétaire."
        flush
      >
        <HistoryBody isError={isError} isPending={isPending} events={events} />
        <Pager page={page} maxPage={maxPage} onPageChange={goToPage} />
      </AdminCard>
    </div>
  )
}
