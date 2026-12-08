import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/react/pagination"

import { buttonVariants } from "@/components/ui/button"

interface PagerProps {
  page: number
  maxPage: number
  onPageChange: (next: number) => void
}

// A step at either end is aria-disabled, not disabled: it stays focusable and
// does nothing.
const STEP = `${buttonVariants({ variant: "outline", size: "sm" })} max-md:h-11 data-disabled:opacity-50`

export function Pager({ page, maxPage, onPageChange }: PagerProps) {
  if (maxPage <= 1) {
    return null
  }

  return (
    <Pagination
      aria-label="Pagination"
      pageCount={maxPage}
      page={page}
      onPageChange={onPageChange}
      className="border-outline-variant block border-t px-5 py-3.5"
    >
      <PaginationList className="flex items-center justify-center gap-4">
        <PaginationItem>
          <PaginationPrevious className={STEP}>‹ Précédent</PaginationPrevious>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            page={page}
            render={<span />}
            className="text-on-surface-variant text-admin-meta"
          >
            Page {page} sur {maxPage}
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext className={STEP}>Suivant ›</PaginationNext>
        </PaginationItem>
      </PaginationList>
    </Pagination>
  )
}
