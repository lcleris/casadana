import {
  Field as FieldPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field"
import type * as React from "react"

import { cn } from "@/lib/utils"

function Field({ className, ...props }: React.ComponentProps<typeof FieldPrimitive>) {
  return (
    <FieldPrimitive
      className={cn("flex w-full flex-col gap-2 data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof FieldLabelPrimitive>) {
  return (
    <FieldLabelPrimitive
      className={cn("w-fit text-sm leading-snug font-medium select-none", className)}
      {...props}
    />
  )
}

function FieldError({ className, ...props }: React.ComponentProps<typeof FieldErrorPrimitive>) {
  return <FieldErrorPrimitive className={cn("text-sm text-destructive", className)} {...props} />
}

export { Field, FieldError, FieldLabel }
