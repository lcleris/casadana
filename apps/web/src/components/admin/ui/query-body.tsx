import type { UseQueryResult } from "@tanstack/react-query"
import type { ReactElement } from "react"

import { EmptyState } from "@/components/admin/ui/empty-state"
import { Button } from "@/components/ui/button"

interface QueryBodyProps {
  query: Pick<UseQueryResult, "data" | "isError" | "isPending" | "refetch">
  /** What failed to load, after "Impossible de charger", e.g. "les réservations". */
  subject: string
  children: ReactElement
}

/**
 * A failed fetch must never read as an empty list. Rows already on screen stay
 * when only a background refetch fails; the error replaces the body only when
 * there is nothing to show.
 */
export function QueryBody({ query, subject, children }: QueryBodyProps) {
  if (query.data === undefined && query.isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-5 py-10">
        <p className="text-on-surface-variant text-admin text-center">
          Impossible de charger {subject}. Vérifiez votre connexion puis réessayez.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void query.refetch()
          }}
        >
          Réessayer
        </Button>
      </div>
    )
  }
  if (query.isPending) {
    return <EmptyState message="Chargement…" />
  }
  return children
}
