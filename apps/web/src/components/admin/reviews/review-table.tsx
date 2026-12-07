import type { Review, ReviewStatus } from "@casa-dana/contract/reviews"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { useState } from "react"

import { REVIEW_STATUS_LABELS, REVIEW_STATUSES } from "@/components/admin/reviews/review-status"
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog"
import { EmptyState } from "@/components/admin/ui/empty-state"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"

const STATUS_ITEMS = REVIEW_STATUSES.map((s) => ({ value: s, label: REVIEW_STATUS_LABELS[s] }))

function Stars({ rating }: { rating: number }) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)))
  return (
    <span className="whitespace-nowrap" aria-label={`${filled} sur 5`}>
      <span className="text-on-surface">{"★".repeat(filled)}</span>
      <span className="text-on-surface-variant/50">{"★".repeat(5 - filled)}</span>
    </span>
  )
}

interface ReviewTableProps {
  reviews: Array<Review>
  property: "casadana" | "casacasay"
}

export default function ReviewTable({ reviews, property }: ReviewTableProps) {
  const queryClient = useQueryClient()
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null)

  // Invalidate at the admin endpoint prefix (the list is fetched unpaginated,
  // but the prefix also covers the per-status variants), plus the public list
  // this villa's site page reads from. Moderating a review also recomputes the
  // published rating, so the meta has to go with them.
  const invalidateReviews = () => {
    void queryClient.invalidateQueries({ queryKey: orpc.reviews.listAdmin.key() })
    void queryClient.invalidateQueries({
      queryKey: orpc.reviews.listVilla.key({ input: { slug: property } }),
    })
    void queryClient.invalidateQueries({
      queryKey: orpc.reviews.meta.key({ input: { slug: property } }),
    })
  }

  const { mutate: patchReview } = useMutation(
    orpc.reviews.patch.mutationOptions({
      onSuccess: () => {
        invalidateReviews()
      },
      onError: () => {
        toast("Impossible de mettre à jour l'avis")
      },
    }),
  )

  const { mutate: deleteReview } = useMutation(
    orpc.reviews.delete.mutationOptions({
      onSuccess: () => {
        invalidateReviews()
        toast("Avis supprimé")
      },
      onError: () => {
        toast("Impossible de supprimer l'avis")
      },
    }),
  )

  // The per-call onSuccess runs on top of the hook's own, which does the
  // invalidating — only the wording differs between the two patches.
  const handleFeatured = (r: Review, featured: boolean) => {
    patchReview(
      { id: r.id, featured },
      {
        onSuccess: () => {
          toast(featured ? "Avis mis en avant" : "Avis retiré de la mise en avant")
        },
      },
    )
  }

  const handleStatus = (r: Review, status: ReviewStatus) => {
    patchReview(
      { id: r.id, status },
      {
        onSuccess: () => {
          toast("Statut de l'avis mis à jour")
        },
      },
    )
  }

  const handleDelete = (r: Review) => {
    setPendingDelete(r)
  }

  const confirmDelete = () => {
    if (pendingDelete !== null) {
      deleteReview({ id: pendingDelete.id })
    }
  }

  if (reviews.length === 0) {
    return <EmptyState message="Aucun avis pour le moment." />
  }

  return (
    <div className="relative overflow-x-auto">
      <table className="text-admin w-full min-w-[720px] border-collapse">
        <thead>
          <tr className="border-outline-variant bg-surface-container-low text-on-surface-variant text-admin-caps border-b text-left font-semibold uppercase">
            <th className="px-5 py-2.5">Voyageur</th>
            <th className="px-5 py-2.5">Note</th>
            <th className="px-5 py-2.5">Commentaire</th>
            <th className="px-5 py-2.5">Mis en avant</th>
            <th className="px-5 py-2.5">Statut</th>
            <th className="px-5 py-2.5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id} className="border-outline-variant border-b last:border-0">
              <td className="px-5 py-3 align-top">
                <p className="text-on-surface font-semibold">{r.author_name}</p>
                {r.meta && (
                  <p className="text-on-surface-variant text-admin-meta mt-0.5">{r.meta}</p>
                )}
              </td>
              <td className="px-5 py-3 align-top">
                <Stars rating={r.rating} />
              </td>
              <td className="text-on-surface-variant text-admin-meta max-w-[340px] px-5 py-3 align-top">
                <p className="line-clamp-3">{r.body}</p>
              </td>
              <td className="px-5 py-3 align-top">
                <Switch
                  checked={r.featured}
                  onCheckedChange={(next) => {
                    handleFeatured(r, next)
                  }}
                  aria-label={`Mettre en avant l'avis de ${r.author_name}`}
                />
              </td>
              <td className="px-5 py-3 align-top">
                <Select
                  items={STATUS_ITEMS}
                  value={r.status}
                  onValueChange={(value) => {
                    const status = REVIEW_STATUSES.find((s) => s === value)
                    if (status !== undefined) {
                      handleStatus(r, status)
                    }
                  }}
                >
                  <SelectTrigger
                    aria-label={`Statut de l'avis de ${r.author_name}`}
                    className="border-outline-variant text-on-surface text-admin-meta"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </td>
              <td className="px-5 py-3 align-top">
                <Button
                  type="button"
                  onClick={() => {
                    handleDelete(r)
                  }}
                  aria-label={`Supprimer l'avis de ${r.author_name}`}
                  variant="ghost-destructive"
                  size="icon-sm"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ConfirmDialog
        open={pendingDelete !== null}
        question={`Supprimer l'avis de ${pendingDelete?.author_name ?? ""} ?`}
        onConfirm={confirmDelete}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null)
          }
        }}
      />
    </div>
  )
}
