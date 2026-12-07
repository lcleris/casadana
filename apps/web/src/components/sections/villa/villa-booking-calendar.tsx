import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar"
import type { CalendarDayState } from "@ui-sdk/react/calendar"
import { format, parseISO } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"
import type { CSSProperties } from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"

import {
  canEndStay,
  dayBackground,
  dayCellState,
  dayKey,
  fmtMonth,
  getDaysOfWeek,
  isUnpickable,
} from "./villa-booking-utils"
import type { NightSets, OpenDayState, Picking } from "./villa-booking-utils"

const NAV_CLASS = buttonVariants({
  variant: "round",
  size: "round-sm",
  className: "data-disabled:opacity-50",
})

function Legend() {
  return (
    <ul className="text-on-surface-variant text-micro tracking-label mt-4 flex flex-wrap gap-x-4 gap-y-2 font-mono uppercase">
      <li className="inline-flex items-center gap-2">
        <span
          aria-hidden
          className="size-3"
          style={{ backgroundImage: dayBackground("booked", "booked") }}
        />
        {m.villa_booking_night_booked()}
      </li>
      <li className="inline-flex items-center gap-2">
        <span
          aria-hidden
          className="size-3"
          style={{ backgroundImage: dayBackground("pending", "pending") }}
        />
        {m.villa_booking_night_pending()}
      </li>
      <li className="inline-flex items-center gap-2">
        <span
          aria-hidden
          className="border-outline-variant size-3 border"
          style={{ backgroundImage: dayBackground("booked", "free") }}
        />
        {m.villa_booking_legend_changeover()}
      </li>
    </ul>
  )
}

const OPEN_TITLE = {
  "departure-only": () => m.villa_booking_departure_only(),
  "arrival-after-departure": () => m.villa_booking_arrival_after_departure(),
}

function openTitle(title: OpenDayState["title"]): string | undefined {
  return title === "none" ? undefined : OPEN_TITLE[title]()
}

const FILL_CLASS = {
  range: "bg-secondary-container text-on-secondary-container",
  "range-preview": "bg-secondary-container/50 text-on-secondary-container",
  hover: "hover:bg-surface-container-low",
  none: undefined,
}

const CELL_CLASS = "flex min-h-[42px] items-center justify-center bg-(image:--night-fill)"

function nightFill(background: string | undefined): CSSProperties {
  return { ["--night-fill" as string]: background }
}

function HeldDay({
  label,
  booked,
  background,
}: {
  label: string
  booked: boolean
  background: string | undefined
}) {
  return (
    <span
      title={booked ? m.villa_booking_night_booked() : m.villa_booking_night_pending()}
      style={nightFill(background)}
      className={cn(
        CELL_CLASS,
        "cursor-not-allowed",
        booked
          ? "text-on-surface-variant/50 line-through"
          : "text-secondary decoration-secondary/60 underline decoration-dashed decoration-2 underline-offset-4",
      )}
    >
      {label}
    </span>
  )
}

function OpenDay({
  label,
  state,
  priceCents,
}: {
  label: string
  state: OpenDayState
  priceCents: number
}) {
  return (
    <span
      title={openTitle(state.title)}
      style={nightFill(state.background)}
      className={cn(
        CELL_CLASS,
        "text-on-surface cursor-pointer transition-colors",
        FILL_CLASS[state.fill],
      )}
    >
      <span
        className={cn(
          "flex flex-col items-center justify-center gap-0.5",
          state.isEdge && "bg-primary text-on-primary size-[42px] rounded-full",
          state.checkoutPreview && "bg-primary/70",
        )}
      >
        <span>{label}</span>
        {state.showPrice && (
          <span className="text-on-surface-variant text-micro font-mono leading-none">
            €{Math.round(priceCents / 100)}
          </span>
        )}
      </span>
    </span>
  )
}

interface DayContentProps {
  day: CalendarDayState
  today: Date
  checkIn: Date
  nightSets: NightSets
  previewing: boolean
  priceCentsFor: (date: Date) => number
}

function DayContent({ day, previewing, priceCentsFor, ...rest }: DayContentProps) {
  const state = dayCellState({
    date: parseISO(day.date),
    pickable: !day.disabled,
    rangeEdge: day.rangeStart || day.rangeEnd,
    between: day.inRange && !day.rangeStart && !day.rangeEnd,
    previewing,
    ...rest,
  })
  if (state.kind === "blank") {
    return (
      <span className={cn(CELL_CLASS, "text-outline-variant cursor-default")}>{day.label}</span>
    )
  }
  if (state.kind === "held") {
    return <HeldDay label={day.label} booked={state.booked} background={state.background} />
  }
  return <OpenDay label={day.label} state={state} priceCents={priceCentsFor(state.date)} />
}

interface VillaBookingCalendarProps {
  viewMonth: Date
  onViewMonthChange: (next: Date) => void
  today: Date
  checkIn: Date
  checkOut: Date | null
  // Opened from the departure field: a press ends the stay arriving on this day
  // when it can, as if the arrival had just been picked.
  stayFrom: Date | null
  nightSets: NightSets
  priceCentsFor: (date: Date) => number
  onArrivalPick: (date: Date) => void
  onStayPick: (checkIn: Date, checkOut: Date) => void
}

export function VillaBookingCalendar({
  viewMonth,
  onViewMonthChange,
  today,
  checkIn,
  checkOut,
  stayFrom,
  nightSets,
  priceCentsFor,
  onArrivalPick,
  onStayPick,
}: VillaBookingCalendarProps) {
  const [anchor, setAnchor] = useState<Date | null>(null)
  const picking: Picking =
    anchor === null ? { kind: "arrival", stayFrom } : { kind: "departure", anchor }
  const month = format(viewMonth, "yyyy-MM")
  const days = getDaysOfWeek()

  return (
    <Calendar
      mode="range"
      weekStartsOn={1}
      showOutsideDays={false}
      minDays={2}
      today={dayKey(today)}
      min={dayKey(today)}
      month={month}
      onMonthChange={(next) => {
        onViewMonthChange(parseISO(`${next}-01`))
      }}
      value={checkOut === null ? null : [dayKey(checkIn), dayKey(checkOut)]}
      unavailable={(iso: string) => isUnpickable(nightSets, parseISO(iso), picking)}
      onAnchorChange={(next, details) => {
        if (next === null) {
          setAnchor(null)
          return
        }
        const date = parseISO(next)
        // The calendar can't be opened with a range already started, so the
        // departure field ends the current stay here instead.
        if (anchor === null && stayFrom !== null && canEndStay(nightSets, stayFrom, date)) {
          details.cancel()
          onStayPick(stayFrom, date)
          return
        }
        setAnchor(date)
        onArrivalPick(date)
      }}
      onValueChange={(next) => {
        if (Array.isArray(next) && next.length === 2) {
          onStayPick(parseISO(next[0]), parseISO(next[1]))
        }
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <CalendarPrevious aria-label={m.villa_booking_prev_month()} className={NAV_CLASS}>
          <ChevronLeft aria-hidden="true" />
        </CalendarPrevious>
        <CalendarHeading className="font-display text-primary text-title-sm font-normal italic">
          {(heading) => fmtMonth(parseISO(`${heading.month}-01`))}
        </CalendarHeading>
        <CalendarNext aria-label={m.villa_booking_next_month()} className={NAV_CLASS}>
          <ChevronRight aria-hidden="true" />
        </CalendarNext>
      </div>
      <CalendarGrid className="w-full table-fixed border-separate border-spacing-0.5">
        <CalendarWeekdays>
          {(index) => (
            <CalendarWeekday
              index={index}
              className="text-on-surface-variant text-micro tracking-label py-2 text-center font-mono font-normal uppercase"
            >
              {(weekday) => days[(weekday.weekday + 6) % 7]}
            </CalendarWeekday>
          )}
        </CalendarWeekdays>
        <CalendarWeeks>
          {(cell) => {
            if (cell.hidden) {
              // The month's first row keeps last month's dates, greyed, as
              // the paper calendar does; the last row ends with the month.
              return cell.date < `${month}-01` ? (
                <td aria-hidden className="text-outline-variant text-small p-0 text-center">
                  {Number(cell.date.slice(8))}
                </td>
              ) : (
                <td aria-hidden />
              )
            }
            return (
              <CalendarDay value={cell.date} className="text-small p-0">
                {(day) => (
                  <DayContent
                    day={day}
                    today={today}
                    checkIn={checkIn}
                    nightSets={nightSets}
                    previewing={anchor !== null}
                    priceCentsFor={priceCentsFor}
                  />
                )}
              </CalendarDay>
            )
          }}
        </CalendarWeeks>
      </CalendarGrid>
      <Legend />
    </Calendar>
  )
}
