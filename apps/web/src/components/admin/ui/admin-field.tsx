import type { ReactNode } from "react"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { cn } from "@/lib/utils"

/** Two-column form grid used by every settings card. */
export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>{children}</div>
}

interface AdminFieldProps {
  label: string
  /** Span both columns of the enclosing FieldGrid. */
  span2?: boolean
  error?: string
  children: ReactNode
}

export function AdminField({ label, span2, error, children }: AdminFieldProps) {
  return (
    <Field invalid={error !== undefined} className={cn(span2 === true && "sm:col-span-2")}>
      <FieldLabel>{label}</FieldLabel>
      {children}
      <FieldError>{error}</FieldError>
    </Field>
  )
}

/** Right-aligned action row closing a settings card. */
export function FieldActions({ children }: { children: ReactNode }) {
  return <div className="mt-4 flex justify-end gap-2.5">{children}</div>
}
