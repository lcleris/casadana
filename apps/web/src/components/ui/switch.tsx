import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import type * as React from "react"

import { cn } from "@/lib/utils"

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive>) {
  return (
    <SwitchPrimitive
      className={cn(
        "relative inline-flex h-[22px] w-[38px] shrink-0 rounded-full bg-outline-variant transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:bg-primary data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchThumb className="absolute top-0.5 left-0.5 size-[18px] rounded-full bg-white transition-transform data-checked:translate-x-4" />
    </SwitchPrimitive>
  )
}

export { Switch }
