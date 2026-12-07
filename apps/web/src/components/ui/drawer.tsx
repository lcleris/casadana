import {
  DrawerBackdrop as DrawerBackdropPrimitive,
  DrawerContent as DrawerContentPrimitive,
} from "@ui-sdk/react/drawer"
import type * as React from "react"

import { cn } from "@/lib/utils"

export { Drawer, DrawerClose, DrawerTitle, DrawerTrigger } from "@ui-sdk/react/drawer"

function DrawerContent({
  className,
  ...props
}: React.ComponentProps<typeof DrawerContentPrimitive>) {
  return (
    <>
      <DrawerBackdropPrimitive className="bg-inverse-surface/40" />
      <DrawerContentPrimitive className={cn("bg-surface text-on-surface", className)} {...props} />
    </>
  )
}

export { DrawerContent }
