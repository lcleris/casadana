import {
  MeterIndicator as MeterIndicatorPrimitive,
  MeterTrack as MeterTrackPrimitive,
} from "@ui-sdk/react/meter"
import type * as React from "react"

import { cn } from "@/lib/utils"

export { Meter, MeterLabel, MeterValue } from "@ui-sdk/react/meter"

function MeterTrack({ className, ...props }: React.ComponentProps<typeof MeterTrackPrimitive>) {
  return (
    <MeterTrackPrimitive
      className={cn("bg-outline-variant overflow-hidden", className)}
      {...props}
    />
  )
}

function MeterIndicator({
  className,
  ...props
}: React.ComponentProps<typeof MeterIndicatorPrimitive>) {
  return (
    <MeterIndicatorPrimitive className={cn("bg-secondary block h-full", className)} {...props} />
  )
}

export { MeterIndicator, MeterTrack }
