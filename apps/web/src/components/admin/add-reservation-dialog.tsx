import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NumberInput } from "@/components/ui/number-input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { apiErrorCode, orpc } from "@/lib/orpc"

import { REQUIRED, emailError, pastArrivalError, stayDatesError, utcToday } from "./validation"

interface AddReservationFormValues {
  guestName: string
  guestEmail: string
  guestPhone: string
  checkIn: string
  checkOut: string
  adults: number | null
  source: "direct" | "airbnb" | "booking_com"
}

const SOURCES: Array<{ value: AddReservationFormValues["source"]; label: string }> = [
  { value: "direct", label: "Direct" },
  { value: "airbnb", label: "Airbnb" },
  { value: "booking_com", label: "Booking.com" },
]

interface AddReservationDialogProps {
  property: "casadana" | "casacasay"
}

export default function AddReservationDialog({ property }: AddReservationDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AddReservationFormValues>({
    defaultValues: {
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      checkIn: "",
      checkOut: "",
      adults: 2,
      source: "direct",
    },
  })

  // Invalidate at the endpoint prefix (not the exact page/limit key) so this
  // also refreshes the stat row's separate limit:1 queries, not just this page.
  const bookingsQueryKey = orpc.bookings.list.key()

  const { mutate: createBooking, isPending } = useMutation(
    orpc.bookings.create.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: bookingsQueryKey })
        toast("Réservation ajoutée")
        setOpen(false)
        reset()
      },
      onError: (err) => {
        if (apiErrorCode(err) === "DATES_CONFLICT") {
          setError("checkOut", {
            type: "conflict",
            message: "Ces dates chevauchent une réservation existante.",
          })
        } else {
          toast("Impossible d'ajouter la réservation")
        }
      },
    }),
  )

  const onSubmit = ({ adults, ...values }: AddReservationFormValues) => {
    // The required rule keeps an empty count from getting here; this narrows it.
    if (adults === null) {
      return
    }
    createBooking({
      villa_slug: property,
      guest_name: values.guestName,
      guest_email: values.guestEmail,
      guest_phone: values.guestPhone,
      check_in: values.checkIn,
      check_out: values.checkOut,
      adults,
      children: 0,
      source: values.source,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={buttonVariants({ className: "max-md:h-11" })}>
        Ajouter une réservation
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Ajouter une réservation</DialogTitle>
        <form
          onSubmit={(e) => {
            void handleSubmit(onSubmit)(e)
          }}
          noValidate
          className="flex flex-col gap-3"
        >
          <Field invalid={Boolean(errors.guestName?.message)}>
            <FieldLabel>Nom du voyageur</FieldLabel>
            <Input {...register("guestName", { required: REQUIRED })} />
            <FieldError>{errors.guestName?.message}</FieldError>
          </Field>
          <Field invalid={Boolean(errors.guestEmail?.message)}>
            <FieldLabel>E-mail</FieldLabel>
            <Input
              type="email"
              {...register("guestEmail", { required: REQUIRED, validate: emailError })}
            />
            <FieldError>{errors.guestEmail?.message}</FieldError>
          </Field>
          <Field invalid={Boolean(errors.guestPhone?.message)}>
            <FieldLabel>Téléphone</FieldLabel>
            <Input {...register("guestPhone", { required: REQUIRED })} />
            <FieldError>{errors.guestPhone?.message}</FieldError>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field invalid={Boolean(errors.checkIn?.message)}>
              <FieldLabel>Arrivée</FieldLabel>
              <Controller
                control={control}
                name="checkIn"
                rules={{
                  required: REQUIRED,
                  validate: (checkIn) => pastArrivalError(checkIn, utcToday()),
                  deps: "checkOut",
                }}
                render={({ field }) => (
                  <DatePicker
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                    }}
                    onBlur={() => {
                      field.onBlur()
                    }}
                  />
                )}
              />
              <FieldError>{errors.checkIn?.message}</FieldError>
            </Field>
            <Field invalid={Boolean(errors.checkOut?.message)}>
              <FieldLabel>Départ</FieldLabel>
              <Controller
                control={control}
                name="checkOut"
                rules={{
                  required: REQUIRED,
                  validate: (checkOut, { checkIn }) => stayDatesError(checkIn, checkOut),
                }}
                render={({ field }) => (
                  <DatePicker
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                    }}
                    onBlur={() => {
                      field.onBlur()
                    }}
                  />
                )}
              />
              <FieldError>{errors.checkOut?.message}</FieldError>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field invalid={Boolean(errors.adults?.message)}>
              <FieldLabel>Voyageurs</FieldLabel>
              <Controller
                control={control}
                name="adults"
                rules={{
                  validate: (adults) =>
                    adults !== null && Number.isInteger(adults) && adults >= 1 && adults <= 10
                      ? true
                      : "Indiquez entre 1 et 10 voyageurs.",
                }}
                render={({ field }) => (
                  <NumberInput
                    min={1}
                    max={10}
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                    }}
                    onBlur={() => {
                      field.onBlur()
                    }}
                  />
                )}
              />
              <FieldError>{errors.adults?.message}</FieldError>
            </Field>
            <Field>
              <FieldLabel>Source</FieldLabel>
              <Controller
                control={control}
                name="source"
                render={({ field }) => (
                  <Select
                    items={SOURCES}
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SOURCES.map((source) => (
                        <SelectItem key={source.value} value={source.value}>
                          {source.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          <div className="mt-2 flex justify-end gap-2.5">
            <DialogClose className={buttonVariants({ variant: "outline" })}>Annuler</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Enregistrement…" : "Enregistrer la réservation"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
