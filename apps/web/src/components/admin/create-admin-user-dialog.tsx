import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { apiErrorCode, orpc } from "@/lib/orpc"

import { REQUIRED, emailError } from "./validation"

interface CreateAdminUserFormValues {
  email: string
  password: string
}

export default function CreateAdminUserDialog() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateAdminUserFormValues>({
    defaultValues: { email: "", password: "" },
  })

  const { mutate: createUser, isPending } = useMutation(
    orpc.admin.createUser.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: orpc.admin.listUsers.key() })
        toast("Administrateur ajouté")
        setOpen(false)
        reset()
      },
      onError: (err) => {
        if (apiErrorCode(err) === "EMAIL_TAKEN") {
          setError("email", {
            type: "taken",
            message: "Un administrateur avec cet e-mail existe déjà.",
          })
        } else {
          toast("Impossible d'ajouter l'administrateur")
        }
      },
    }),
  )

  const onSubmit = (values: CreateAdminUserFormValues) => {
    createUser(values)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={buttonVariants({ className: "max-md:h-11" })}>
        Ajouter un administrateur
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Ajouter un administrateur</DialogTitle>
        <form
          onSubmit={(e) => {
            void handleSubmit(onSubmit)(e)
          }}
          noValidate
          className="flex flex-col gap-3"
        >
          <Field invalid={Boolean(errors.email?.message)}>
            <FieldLabel>E-mail</FieldLabel>
            <Input
              type="email"
              {...register("email", { required: REQUIRED, validate: emailError })}
            />
            <FieldError>{errors.email?.message}</FieldError>
          </Field>
          <Field invalid={Boolean(errors.password?.message)}>
            <FieldLabel>Mot de passe</FieldLabel>
            <Input
              type="password"
              {...register("password", {
                required: REQUIRED,
                minLength: {
                  value: 8,
                  message: "Le mot de passe doit contenir au moins 8 caractères.",
                },
              })}
            />
            <FieldError>{errors.password?.message}</FieldError>
          </Field>
          <div className="mt-2 flex justify-end gap-2.5">
            <DialogClose className={buttonVariants({ variant: "outline" })}>Annuler</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Ajout…" : "Ajouter un administrateur"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
