import type { ReviewCategoryRatings } from "@casa-dana/contract/reviews"
import { useMutation } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { StarRating } from "@/components/ui/rating"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { apiErrorMessage, orpc } from "@/lib/orpc"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

interface VillaReviewFormProps {
  villaSlug: string
  /**
   * The five per-category labels from the villa's own copy, in the order the
   * API's category keys are declared. Reused here so the form and the
   * breakdown bars above it never word the same category differently.
   */
  barLabels: Array<string>
}

const CATEGORY_KEYS = [
  "cleanliness",
  "comfort",
  "location",
  "host",
  "value",
] as const satisfies ReadonlyArray<keyof ReviewCategoryRatings>

type CategoryKey = (typeof CATEGORY_KEYS)[number]

interface ReviewFormValues {
  authorName: string
  rating: number
  body: string
  /** 0 means "not rated" — the API wants 1..5 or the key left off entirely. */
  categories: Record<CategoryKey, number>
}

const DEFAULT_VALUES: ReviewFormValues = {
  authorName: "",
  rating: 5,
  body: "",
  categories: { cleanliness: 0, comfort: 0, location: 0, host: 0, value: 0 },
}

/** Undefined when the visitor scored nothing, so the key never reaches the API. */
function toCategoryRatings(scores: Record<CategoryKey, number>): ReviewCategoryRatings | undefined {
  const scored: ReviewCategoryRatings = {}
  for (const key of CATEGORY_KEYS) {
    if (scores[key] > 0) {
      scored[key] = scores[key]
    }
  }
  return Object.keys(scored).length > 0 ? scored : undefined
}

// Its own wording rather than the shared one: the visitor should know which
// fields to fix, and that a rate limit is not about what they wrote.
const ERROR_OVERRIDES = {
  INVALID_PAYLOAD: m.villa_reviews_form_error_invalid,
  RATE_LIMITED: m.villa_reviews_form_error_rate_limited,
  VALIDATION: m.villa_reviews_form_error_invalid,
}

const fieldLabelClassName =
  "text-on-surface-variant block w-full font-mono text-label-sm font-normal uppercase"

const inputClassName =
  "text-primary placeholder:text-on-surface-variant/50 mt-1 h-auto w-full rounded-none border-0 bg-transparent px-0 py-0 text-body shadow-none focus-visible:border-0 focus-visible:ring-0"

export default function VillaReviewForm({ villaSlug, barLabels }: VillaReviewFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const [topLevelError, setTopLevelError] = useState<string | null>(null)

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormValues>({ defaultValues: DEFAULT_VALUES })

  const rating = useWatch({ control, name: "rating" })
  const categories = useWatch({ control, name: "categories" })

  const { mutate: submitReview, isPending } = useMutation(
    orpc.reviews.submitVilla.mutationOptions({
      onSuccess: () => {
        // Nothing to invalidate: the review lands `pending`, so neither the
        // public listing nor the computed figures have moved.
        setTopLevelError(null)
        setSubmitted(true)
        toast(m.villa_reviews_form_success_toast())
      },
      onError: (err) => {
        setTopLevelError(apiErrorMessage(err, ERROR_OVERRIDES))
      },
    }),
  )

  const onSubmit = (values: ReviewFormValues) => {
    setTopLevelError(null)
    submitReview({
      slug: villaSlug,
      author_name: values.authorName.trim(),
      rating: values.rating,
      body: values.body.trim(),
      categories: toCategoryRatings(values.categories),
    })
  }

  const panelClassName = "bg-background border-outline-variant border p-6 md:p-8"

  if (submitted) {
    return (
      <div className={cn(panelClassName, "text-center")}>
        <h3 className="font-display text-primary text-title-lg font-light italic">
          {m.villa_reviews_form_success_title()}
        </h3>
        <p className="text-on-surface-variant text-body mx-auto mt-3 max-w-[42ch] leading-relaxed">
          {m.villa_reviews_form_success_body()}
        </p>
      </div>
    )
  }

  return (
    <div className={panelClassName}>
      <span className="text-secondary text-label inline-flex items-center gap-3 font-mono uppercase before:block before:h-px before:w-6 before:bg-current">
        {m.villa_reviews_form_chapter()}
      </span>
      <h3 className="font-display text-primary text-title-lg mt-3 leading-none font-light md:text-[32px]">
        <em className="italic-display">{m.villa_reviews_form_title()}</em>
      </h3>
      <p className="text-on-surface-variant text-body mt-3 max-w-[52ch] leading-relaxed">
        {m.villa_reviews_form_intro()}
      </p>

      <form
        onSubmit={(e) => {
          void handleSubmit(onSubmit)(e)
        }}
        noValidate
        className="mt-7"
      >
        <Field className="border-outline-variant gap-0 border-b pb-5">
          <FieldLabel className={fieldLabelClassName}>
            {m.villa_reviews_form_rating_label()}
          </FieldLabel>
          <StarRating
            value={rating}
            starClassName="text-[26px]"
            className="mt-2"
            getValueLabel={(count) => m.villa_reviews_form_aria_rate_overall({ count })}
            onValueChange={(next) => {
              if (next !== null) {
                setValue("rating", next, { shouldDirty: true })
              }
            }}
          />
        </Field>

        <div className="border-outline-variant grid border-b">
          <Field className="gap-0 py-4">
            <FieldLabel className={fieldLabelClassName}>
              {m.villa_reviews_form_name_label()}
            </FieldLabel>
            <Input
              type="text"
              autoComplete="name"
              aria-invalid={errors.authorName ? true : undefined}
              placeholder={m.villa_reviews_form_name_placeholder()}
              className={inputClassName}
              {...register("authorName", { required: true, validate: (v) => v.trim().length > 0 })}
            />
          </Field>
        </div>

        <div className="border-outline-variant grid border-b">
          <Field className="gap-0 py-4">
            <FieldLabel className={fieldLabelClassName}>
              {m.villa_reviews_form_body_label()}
            </FieldLabel>
            <Textarea
              rows={4}
              maxLength={2000}
              aria-invalid={errors.body ? true : undefined}
              placeholder={m.villa_reviews_form_body_placeholder()}
              className="text-primary placeholder:text-on-surface-variant/50 text-body mt-1 min-h-[84px] w-full resize-none rounded-none border-0 bg-transparent px-0 py-0 leading-relaxed shadow-none focus-visible:border-0 focus-visible:ring-0"
              {...register("body", { required: true, validate: (v) => v.trim().length > 0 })}
            />
          </Field>
        </div>

        <fieldset className="border-outline-variant border-b py-5">
          <legend className={cn(fieldLabelClassName, "mb-1")}>
            {m.villa_reviews_form_categories_label()}
          </legend>
          <p className="text-on-surface-variant/70 text-small mb-3">
            {m.villa_reviews_form_categories_hint()}
          </p>
          <div className="grid max-w-[400px] gap-2.5">
            {CATEGORY_KEYS.map((key, i) => {
              const label = barLabels[i] ?? key
              return (
                <Field key={key} className="flex-row items-center justify-between gap-4">
                  <FieldLabel className="text-on-surface-variant text-label font-mono font-normal uppercase">
                    {label}
                  </FieldLabel>
                  <StarRating
                    value={categories[key] || null}
                    deselectable
                    starClassName="text-body"
                    getValueLabel={(count) =>
                      m.villa_reviews_form_aria_rate({ category: label, count })
                    }
                    onValueChange={(next) => {
                      setValue(`categories.${key}`, next ?? 0, { shouldDirty: true })
                    }}
                  />
                </Field>
              )
            })}
          </div>
        </fieldset>

        {(errors.authorName !== undefined || errors.body !== undefined) && (
          <p role="alert" className="text-error text-small mt-4">
            {m.villa_reviews_form_required()}
          </p>
        )}

        {topLevelError !== null && (
          <p
            role="alert"
            className="border-error/30 bg-error-container/20 text-error text-small mt-4 border px-3 py-2"
          >
            {topLevelError}
          </p>
        )}

        <Button
          type="submit"
          data-agent-confirm={m.villa_reviews_agent_confirm()}
          disabled={isPending}
          variant="editorial"
          size="editorial"
          className="mt-6 w-full md:w-auto"
        >
          {isPending ? m.villa_reviews_form_sending() : m.villa_reviews_form_submit()}
          {!isPending && <ArrowRight size={12} />}
        </Button>
      </form>
    </div>
  )
}
