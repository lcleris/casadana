import { Rating, RatingItem } from "@ui-sdk/react/rating"
import type * as React from "react"

import { cn } from "@/lib/utils"

// web.css is not loaded, so the radio that picks each score is laid over its
// star here.
function StarRating({
  className,
  starClassName,
  ...props
}: React.ComponentProps<typeof Rating> & { starClassName?: string }) {
  return (
    <Rating className={cn("flex items-center gap-0.5", className)} {...props}>
      <RatingItem
        className={cn(
          "relative inline-flex leading-none text-outline-variant transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring data-filled:text-secondary data-highlighted:text-secondary/60 [&_[data-slot=rating-radio]]:absolute [&_[data-slot=rating-radio]]:inset-0 [&_[data-slot=rating-radio]]:cursor-pointer [&_[data-slot=rating-radio]]:opacity-0",
          starClassName,
        )}
      >
        <span aria-hidden="true">★</span>
      </RatingItem>
    </Rating>
  )
}

export { StarRating }
