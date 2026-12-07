import type { ReviewCategoryRatings } from "@casa-dana/contract/reviews"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NumberInput } from "@/components/ui/number-input"
import { StarRating } from "@/components/ui/rating"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"

const CATEGORY_FIELDS = [
  { key: "cleanliness", label: "Propreté" },
  { key: "comfort", label: "Confort" },
  { key: "location", label: "Emplacement" },
  { key: "host", label: "Hôte" },
  { key: "value", label: "Rapport qualité-prix" },
] as const

type CategoryKey = (typeof CATEGORY_FIELDS)[number]["key"]

interface AddReviewFormValues {
  authorName: string
  meta: string
  rating: number
  body: string
  source: string
  // Null while blank, so an empty input stays absent instead of collapsing to
  // 0, which the API rejects — scores have to be 1-5 or absent.
  categories: Record<CategoryKey, number | null>
}

const DEFAULT_VALUES: AddReviewFormValues = {
  authorName: "",
  meta: "",
  rating: 5,
  body: "",
  source: "",
  categories: { cleanliness: null, comfort: null, location: null, host: null, value: null },
}

/** Undefined when nothing was scored, so the key is left off the payload entirely. */
function toCategoryRatings(
  values: Record<CategoryKey, number | null>,
): ReviewCategoryRatings | undefined {
  const scored: ReviewCategoryRatings = {}
  for (const { key } of CATEGORY_FIELDS) {
    const score = values[key]
    if (score !== null) {
      scored[key] = score
    }
  }
  return Object.keys(scored).length > 0 ? scored : undefined
}

interface AddReviewDialogProps {
  property: "casadana" | "casacasay"
}

export default function AddReviewDialog({ property }: AddReviewDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { register, handleSubmit, reset, control, setValue } = useForm<AddReviewFormValues>({
    defaultValues: DEFAULT_VALUES,
  })
  const rating = useWatch({ control, name: "rating" })

  const { mutate: createReview, isPending } = useMutation(
    orpc.reviews.createAdmin.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: orpc.reviews.listAdmin.key() })
        void queryClient.invalidateQueries({
          queryKey: orpc.reviews.listVilla.key({ input: { slug: property } }),
        })
        // An approved review shifts the computed figures, so the breakdown card
        // has to refetch alongside the lists.
        void queryClient.invalidateQueries({
          queryKey: orpc.reviews.meta.key({ input: { slug: property } }),
        })
        toast("Avis ajouté")
        setOpen(false)
        reset(DEFAULT_VALUES)
      },
      onError: () => {
        toast("Impossible d'ajouter l'avis")
      },
    }),
  )

  const onSubmit = (values: AddReviewFormValues) => {
    const authorName = values.authorName.trim()
    const body = values.body.trim()
    if (authorName === "" || body === "") {
      toast("Renseignez le nom et le commentaire")
      return
    }
    createReview({
      villa_slug: property,
      author_name: authorName,
      rating: values.rating,
      body,
      meta: values.meta.trim(),
      source: values.source.trim() || "Réservation directe",
      status: "approved",
      featured: false,
      categories: toCategoryRatings(values.categories),
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={buttonVariants()}>
        <Plus />
        Ajouter un avis
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Ajouter un avis</DialogTitle>
        <form
          onSubmit={(e) => {
            void handleSubmit(onSubmit)(e)
          }}
          className="flex flex-col gap-3"
        >
          <Field>
            <FieldLabel>Nom du voyageur</FieldLabel>
            <Input {...register("authorName")} />
          </Field>
          <Field>
            <FieldLabel>Ligne de contexte</FieldLabel>
            <Input placeholder="Paris, France · Séjour en juin 2026" {...register("meta")} />
          </Field>
          <Field>
            <FieldLabel>Note</FieldLabel>
            <StarRating
              value={rating}
              starClassName="rounded-md px-1 py-0.5 text-lg text-on-surface-variant/50 data-filled:text-on-surface data-highlighted:text-on-surface/60"
              getValueLabel={(n) => (n === 1 ? "Noter 1 étoile" : `Noter ${n} étoiles`)}
              onValueChange={(next) => {
                if (next !== null) {
                  setValue("rating", next)
                }
              }}
            />
          </Field>
          <Field>
            <FieldLabel>Notes par catégorie (facultatif)</FieldLabel>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CATEGORY_FIELDS.map(({ key, label }) => (
                <Field key={key} className="gap-1">
                  <FieldLabel className="text-on-surface-variant text-admin-meta font-semibold">
                    {label}
                  </FieldLabel>
                  <Controller
                    control={control}
                    name={`categories.${key}`}
                    render={({ field }) => (
                      <NumberInput
                        min={1}
                        max={5}
                        step={1}
                        placeholder="1-5"
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value)
                        }}
                        onBlur={() => {
                          field.onBlur()
                        }}
                      />
                    )}
                  />
                </Field>
              ))}
            </div>
          </Field>
          <Field>
            <FieldLabel>Commentaire</FieldLabel>
            <Textarea rows={4} {...register("body")} />
          </Field>
          <Field>
            <FieldLabel>Source</FieldLabel>
            <Input placeholder="via Airbnb · Couple" {...register("source")} />
          </Field>
          <div className="mt-2 flex justify-end gap-2.5">
            <DialogClose className={buttonVariants({ variant: "outline" })}>Annuler</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Enregistrement…" : "Enregistrer l'avis"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
