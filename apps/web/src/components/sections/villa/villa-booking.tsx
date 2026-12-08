import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { ArrowRight } from "lucide-react"
import { useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import type { VillaData } from "@/constants/villas.const"
import { apiErrorCode, apiErrorMessage, orpc } from "@/lib/orpc"
import { usePublishedRating } from "@/lib/use-published-rating"
import { cn } from "@/lib/utils"
import { m } from "@/paraglide/messages"
import { getLocale } from "@/paraglide/runtime"

import { VillaBookingCalendar } from "./villa-booking-calendar"
import { ContactFields, GuestsField } from "./villa-booking-fields"
import { useVillaBookingPricing } from "./villa-booking-pricing"
import { VillaBookingSummary } from "./villa-booking-summary"
import {
  dayKey,
  firstOfMonth,
  fmt,
  getBlockReason,
  parseValidationMessage,
  startOfToday,
} from "./villa-booking-utils"
import type { BookingFormValues } from "./villa-booking-utils"

interface VillaBookingProps {
  villaSlug: string
  booking: VillaData["booking"]
}

type DateField = "in" | "out"

const PANEL_CLASS =
  "bg-background border-outline-variant editorial-shadow border p-6 md:sticky md:top-28 md:p-8"
const TRIGGER_LABEL_CLASS = "text-on-surface-variant block font-mono text-label-sm uppercase"
const TRIGGER_VALUE_CLASS = "font-display text-primary mt-1 block text-title-sm italic"

interface DateTriggerProps {
  field: DateField
  label: string
  value: string
  className: string
  onOpen: (field: DateField) => void
}

function DateTrigger({ field, label, value, className, onOpen }: DateTriggerProps) {
  return (
    <PopoverTrigger
      payload={field}
      onClick={() => {
        onOpen(field)
      }}
      className={cn(
        "hover:bg-surface-container-low data-open:bg-surface-container-low block bg-white px-4 py-3.5 text-left transition-colors",
        className,
      )}
    >
      <span className={TRIGGER_LABEL_CLASS}>{label}</span>{" "}
      <span className={TRIGGER_VALUE_CLASS}>{value}</span>
    </PopoverTrigger>
  )
}

interface RatingStripProps {
  filledStars: number
  score: number
  count: number
}

function RatingStrip({ filledStars, score, count }: RatingStripProps) {
  return (
    <div className="border-outline-variant text-label mb-6 flex flex-col gap-1 border-b pb-6 font-mono">
      <span className="text-secondary text-small tracking-[2px]">
        {"★".repeat(filledStars)}
        {"☆".repeat(5 - filledStars)}
      </span>
      <span className="text-on-surface-variant">
        {score.toFixed(2)} · {m.villa_booking_review_count({ count })}
      </span>
    </div>
  )
}

export default function VillaBooking({ villaSlug, booking }: VillaBookingProps) {
  // Computed once at mount — dates won't shift if the user keeps the page open
  // across midnight, which is fine for a booking flow.
  const today = useMemo(() => startOfToday(), [])

  const { control, register, handleSubmit, setValue, setError } = useForm<BookingFormValues>({
    defaultValues: {
      name: "",
      checkIn: today,
      checkOut: null,
      guests: booking.defaultGuests,
      email: "",
      tel: "",
      description: "",
    },
  })

  const checkIn = useWatch({ control, name: "checkIn" })
  const checkOut = useWatch({ control, name: "checkOut" })
  // Where the stay ends for pricing and the calendar window: the arrival day
  // itself (zero nights) until a departure is picked.
  const stayEnd = checkOut ?? checkIn

  const [activeField, setActiveField] = useState<DateField | null>(null)
  const [viewMonth, setViewMonth] = useState<Date>(() => firstOfMonth(today))

  const [submitted, setSubmitted] = useState(false)
  const [topLevelError, setTopLevelError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { mutate: createBooking, isPending } = useMutation(
    orpc.bookings.create.mutationOptions({
      onSuccess: () => {
        setSubmitted(true)
        setTopLevelError(null)
        void queryClient.invalidateQueries({
          queryKey: orpc.villas.availability.key({ input: { slug: villaSlug } }),
        })
      },
      onError: (err) => {
        if (apiErrorCode(err) === "VALIDATION") {
          for (const { field, type, message } of parseValidationMessage(err.message)) {
            setError(field, { type, message })
          }
          setTopLevelError(null)
          return
        }
        setTopLevelError(apiErrorMessage(err))
      },
    }),
  )

  const {
    nightSets,
    nightPricesByDate,
    baseNightlyCents,
    nights,
    nightsSubtotal,
    cleaningFee,
    conciergeFee,
    total,
    priceBreakdown,
  } = useVillaBookingPricing({
    villaSlug,
    fallbackNightlyEuros: booking.nightly,
    viewMonth,
    checkIn,
    stayEnd,
    calendarOpen: activeField !== null,
  })

  // Computed from approved reviews — the same figures the reviews section
  // further down the page shows. Null until a review is approved, in which case
  // the panel shows the rate alone rather than a rating no guest ever gave.
  const publishedRating = usePublishedRating(villaSlug)

  const priceCentsFor = (date: Date): number =>
    nightPricesByDate.get(dayKey(date)) ?? baseNightlyCents

  const openCal = (field: DateField) => {
    setActiveField(field)
    setViewMonth(firstOfMonth(field === "in" ? checkIn : stayEnd))
  }

  const name = useWatch({ control, name: "name" })
  const email = useWatch({ control, name: "email" })
  const tel = useWatch({ control, name: "tel" })
  const blockReason = getBlockReason(nightSets, { checkIn, checkOut, name, email, tel })

  const onSubmit = (values: BookingFormValues) => {
    if (values.checkOut === null || blockReason !== null) {
      return
    }
    createBooking({
      villa_slug: villaSlug,
      guest_name: values.name,
      guest_email: values.email,
      guest_phone: values.tel,
      check_in: dayKey(values.checkIn),
      check_out: dayKey(values.checkOut),
      adults: values.guests,
      children: 0,
      message: values.description,
      // The language this guest is reading the site in. It's persisted with
      // the booking so every email about it — including the approval sent
      // weeks later — is written in that language rather than in French.
      locale: getLocale(),
    })
  }

  if (submitted) {
    return (
      <aside id="book" className={PANEL_CLASS}>
        <div className="text-center">
          <h3 className="font-display text-primary text-title-lg italic">
            {m.villa_booking_success_title()}
          </h3>
          <p className="text-on-surface-variant text-body mt-3">{m.villa_booking_success_body()}</p>
        </div>
      </aside>
    )
  }

  return (
    <aside id="book" className={PANEL_CLASS}>
      {/* No headline nightly rate here: a single "from" figure misread the
          stay whenever a season rule or an override applied, and the real
          per-night prices are on the calendar and in the summary below. The
          rating carries the header on its own, and the whole strip drops when
          no review is approved rather than leaving an empty rule. */}
      {publishedRating !== null && (
        <RatingStrip
          filledStars={publishedRating.filledStars}
          score={publishedRating.score}
          count={publishedRating.count}
        />
      )}

      <form
        onSubmit={(e) => {
          void handleSubmit(onSubmit)(e)
        }}
        noValidate
      >
        <Popover
          open={activeField !== null}
          onOpenChange={(open) => {
            if (!open) {
              setActiveField(null)
            }
          }}
        >
          <div className="border-outline-variant relative grid grid-cols-2 border">
            <DateTrigger
              field="in"
              label={m.villa_booking_check_in()}
              value={fmt(checkIn)}
              className="border-outline-variant border-r"
              onOpen={openCal}
            />
            <DateTrigger
              field="out"
              label={m.villa_booking_check_out()}
              value={checkOut === null ? m.villa_booking_add_date() : fmt(checkOut)}
              className=""
              onOpen={openCal}
            />
            <PopoverContent
              inline
              keepMounted
              aria-label={
                activeField === "out" ? m.villa_booking_check_out() : m.villa_booking_check_in()
              }
              initialFocus='[data-slot="calendar-day"][tabindex="0"]'
              className="border-outline-variant editorial-shadow absolute top-[calc(100%+8px)] right-0 left-0 z-30 border bg-white p-5"
            >
              {activeField !== null && (
                <VillaBookingCalendar
                  viewMonth={viewMonth}
                  onViewMonthChange={setViewMonth}
                  today={today}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  stayFrom={activeField === "out" ? checkIn : null}
                  nightSets={nightSets}
                  priceCentsFor={priceCentsFor}
                  onArrivalPick={(date) => {
                    setValue("checkIn", date, { shouldDirty: true })
                    setValue("checkOut", null, { shouldDirty: true })
                  }}
                  onStayPick={(arrival, departure) => {
                    setValue("checkIn", arrival, { shouldDirty: true })
                    setValue("checkOut", departure, { shouldDirty: true })
                    setActiveField(null)
                  }}
                />
              )}
            </PopoverContent>
          </div>
        </Popover>

        <GuestsField control={control} maxGuests={booking.maxGuests} />

        <ContactFields register={register} />

        {topLevelError !== null && (
          <p className="border-error/30 bg-error-container/20 text-error text-small mt-3 border px-3 py-2">
            {topLevelError}
          </p>
        )}

        <Button
          type="submit"
          data-agent-confirm={m.villa_booking_agent_confirm()}
          disabled={isPending || blockReason !== null}
          variant="editorial"
          size="editorial"
          className="mt-4 w-full"
        >
          {isPending ? m.villa_booking_request_sending() : m.villa_booking_request_book()}
          {!isPending && <ArrowRight size={12} />}
        </Button>
        {blockReason !== null && (
          <output className="text-on-surface-variant text-small mt-2 block text-center">
            {blockReason}
          </output>
        )}
        <Button
          type="button"
          variant="editorial-outline"
          size="editorial"
          className="mt-2.5 w-full"
        >
          {m.villa_booking_contact_host()}
        </Button>
      </form>

      {/* No total before a departure is picked: zero nights plus the fees
          would read as a price for the stay. */}
      {checkOut !== null && (
        <VillaBookingSummary
          priceBreakdown={priceBreakdown}
          nights={nights}
          nightsSubtotal={nightsSubtotal}
          cleaningFee={cleaningFee}
          conciergeFee={conciergeFee}
          total={total}
        />
      )}
      <p className="text-on-surface-variant mt-4 text-center text-xs italic">
        {m.villa_booking_no_charge_note()}
      </p>
    </aside>
  )
}
