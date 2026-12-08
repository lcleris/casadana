import {
  DialogBackdrop as DialogBackdropPrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
} from "@ui-sdk/react/dialog"
import type * as React from "react"

import { cn } from "@/lib/utils"

export { Dialog, DialogClose, DialogTrigger } from "@ui-sdk/react/dialog"

function DialogBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DialogBackdropPrimitive>) {
  return (
    <DialogBackdropPrimitive
      className={cn(
        "fixed inset-0 bg-inverse-surface/40 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Unstyled content part, for dialogs that own their layout (e.g. a full-screen
 * media viewer). Prefer `DialogContent` for regular dialogs.
 */
const DialogPopup = DialogContentPrimitive

function DialogContent({
  className,
  ...props
}: React.ComponentProps<typeof DialogContentPrimitive>) {
  return (
    <>
      <DialogBackdrop />
      <DialogContentPrimitive
        className={cn(
          "fixed top-1/2 left-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-surface p-6 text-on-surface shadow-editorial transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
          className,
        )}
        {...props}
      />
    </>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogTitlePrimitive>) {
  return (
    <DialogTitlePrimitive
      className={cn("mb-4 text-admin-title font-semibold text-on-surface", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPrimitive>) {
  return (
    <DialogDescriptionPrimitive
      className={cn("mb-4 text-admin text-on-surface-variant", className)}
      {...props}
    />
  )
}

export { DialogBackdrop, DialogPopup, DialogContent, DialogDescription, DialogTitle }
