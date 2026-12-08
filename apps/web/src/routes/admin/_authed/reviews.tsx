import { useQuery } from "@tanstack/react-query"
import { Navigate, createFileRoute, useNavigate } from "@tanstack/react-router"

import AddReviewDialog from "@/components/admin/reviews/add-review-dialog"
import RatingBreakdownCard from "@/components/admin/reviews/rating-breakdown-card"
import ReviewTable from "@/components/admin/reviews/review-table"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { AdminPageHeader } from "@/components/admin/ui/admin-page-header"
import { Pager } from "@/components/admin/ui/pager"
import { PROPERTY_LABELS, isProperty } from "@/components/admin/ui/property"
import type { Property } from "@/components/admin/ui/property"
import { PropertySwitch } from "@/components/admin/ui/property-switch"
import { QueryBody } from "@/components/admin/ui/query-body"
import { StatRow, StatTile } from "@/components/admin/ui/stat-tile"
import { orpc } from "@/lib/orpc"

const PAGE_SIZE = 8

interface ReviewsSearch {
  property: Property
  page: number
}

function validateReviewsSearch(search: Record<string, unknown>): ReviewsSearch {
  const property = isProperty(search.property) ? search.property : "casadana"
  const page = Number(search.page)
  return { property, page: Number.isFinite(page) && page >= 1 ? page : 1 }
}

export const Route = createFileRoute("/admin/_authed/reviews")({
  validateSearch: validateReviewsSearch,
  component: ReviewsPage,
})

// Deleting the last row of the last page would otherwise strand the URL on a
// page that no longer exists. Waiting for the fetch is the point: until it
// lands there are no rows, so maxPage reads as 1 and a link straight to
// ?page=3 would be rewritten to page 1 before the data ever arrived.
function ClampPage({ loaded, page, maxPage }: { loaded: boolean; page: number; maxPage: number }) {
  if (!loaded || page <= maxPage) {
    return null
  }
  return <Navigate from={Route.fullPath} replace search={(prev) => ({ ...prev, page: maxPage })} />
}

function ReviewsPage() {
  const { property, page } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const goToPage = (nextPage: number) => {
    void navigate({ search: (prev) => ({ ...prev, page: nextPage }) })
  }

  const switchProperty = (nextProperty: Property) => {
    void navigate({ search: (prev) => ({ ...prev, property: nextProperty, page: 1 }) })
  }

  // The admin endpoint returns every review for the villa in one go, so the
  // counts and the pagination below are both derived client-side.
  const query = useQuery(orpc.reviews.listAdmin.queryOptions({ input: { villa_slug: property } }))
  const { data } = query
  const reviews = data?.reviews ?? []

  // Read from the meta rather than averaging the rows: the published figure
  // counts approved reviews only, and a tile disagreeing with it would read as
  // a bug.
  const { data: meta } = useQuery(orpc.reviews.meta.queryOptions({ input: { slug: property } }))
  const average = meta && meta.display_count > 0 ? meta.display_avg.toFixed(2) : "—"

  const total = reviews.length
  const published = reviews.filter((r) => r.status === "approved").length
  const featured = reviews.filter((r) => r.featured).length

  const maxPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, maxPage)
  const visible = reviews.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div>
      <ClampPage loaded={data !== undefined} page={page} maxPage={maxPage} />
      <AdminPageHeader
        title="Avis"
        description={
          <>Témoignages des voyageurs et notes affichées pour {PROPERTY_LABELS[property]}.</>
        }
        actions={
          <>
            <PropertySwitch value={property} onChange={switchProperty} />
            <AddReviewDialog property={property} />
          </>
        }
      />

      <StatRow>
        <StatTile label="Note moyenne" value={average} />
        <StatTile label="Total des avis" value={data ? total : "—"} />
        <StatTile label="Publiés" value={data ? published : "—"} />
        <StatTile label="Affichés en premier" value={data ? featured : "—"} />
      </StatRow>

      <div className="flex flex-col gap-5">
        <RatingBreakdownCard property={property} />

        <AdminCard title="Avis individuels" flush>
          <QueryBody query={query} subject="les avis">
            <ReviewTable reviews={visible} property={property} />
          </QueryBody>
          <Pager page={currentPage} maxPage={maxPage} onPageChange={goToPage} />
        </AdminCard>
      </div>
    </div>
  )
}
