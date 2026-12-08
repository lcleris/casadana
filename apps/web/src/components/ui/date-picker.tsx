import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker as DatePickerPrimitive,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from "@ui-sdk/react/date-picker"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import type * as React from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { INPUT_CLASSES } from "./input"

type DatePickerProps = Omit<
  React.ComponentProps<typeof DatePickerPrimitive>,
  "children" | "defaultValue" | "mode" | "onValueChange" | "value"
> & {
  /** An ISO date, or "" while empty: the contract of the native date input. */
  value?: string
  onValueChange?: (value: string) => void
  "aria-label"?: string
  invalid?: boolean
}

const STEP = cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "text-muted-foreground")

function DatePicker({
  className,
  value,
  onValueChange,
  "aria-label": ariaLabel,
  invalid,
  ...props
}: DatePickerProps) {
  return (
    <DatePickerPrimitive
      value={value === "" ? null : value}
      onValueChange={(next) => {
        onValueChange?.(typeof next === "string" ? next : "")
      }}
      className={cn("relative", className)}
      {...props}
    >
      <DatePickerInput
        aria-label={ariaLabel}
        aria-invalid={invalid === true ? true : undefined}
        className={cn(INPUT_CLASSES, "pr-8")}
      />
      <DatePickerTrigger
        aria-label="Choisir une date"
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 flex w-8 items-center justify-center rounded-lg outline-none focus-visible:ring-3"
      >
        <CalendarIcon aria-hidden="true" className="size-4" />
      </DatePickerTrigger>
      <DatePickerContent
        aria-label="Choisir une date"
        sideOffset={4}
        className="bg-popover text-popover-foreground ring-foreground/10 origin-(--transform-origin) rounded-lg p-3 shadow-md ring-1 transition-[opacity,scale] duration-100 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
      >
        <div className="mb-2 flex items-center justify-between">
          <CalendarPrevious aria-label="Mois précédent" className={STEP}>
            <ChevronLeftIcon aria-hidden="true" />
          </CalendarPrevious>
          <CalendarHeading className="text-admin font-medium capitalize" />
          <CalendarNext aria-label="Mois suivant" className={STEP}>
            <ChevronRightIcon aria-hidden="true" />
          </CalendarNext>
        </div>
        <CalendarGrid>
          <CalendarWeekdays>
            {(index) => (
              <CalendarWeekday
                index={index}
                className="text-muted-foreground text-admin-meta size-8 font-normal"
              />
            )}
          </CalendarWeekdays>
          <CalendarWeeks>
            {(cell) => (
              <CalendarDay
                value={cell.date}
                className="hover:bg-muted data-selected:bg-primary data-selected:text-on-primary data-today:ring-outline-variant text-admin size-8 cursor-pointer rounded-md text-center data-disabled:cursor-not-allowed data-disabled:opacity-40 data-today:ring-1 data-unavailable:line-through"
              />
            )}
          </CalendarWeeks>
        </CalendarGrid>
      </DatePickerContent>
    </DatePickerPrimitive>
  )
}

export { DatePicker }
