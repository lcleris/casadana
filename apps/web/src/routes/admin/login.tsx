import { useMutation } from "@tanstack/react-query"
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router"
import { useForm } from "react-hook-form"

import { REQUIRED } from "@/components/admin/validation"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { apiErrorCode, orpc } from "@/lib/orpc"

export const Route = createFileRoute("/admin/login")({
  beforeLoad: async ({ context }) => {
    try {
      await context.queryClient.query(orpc.admin.me.queryOptions())
    } catch {
      return
    }
    redirect({
      to: "/admin/reservations",
      search: { property: "casadana", page: 1 },
      throw: true,
    })
  },
  component: AdminLoginPage,
})

interface LoginFormValues {
  email: string
  password: string
}

function AdminLoginPage() {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
  })

  const { mutate: login, isPending } = useMutation(
    orpc.admin.login.mutationOptions({
      onSuccess: () => {
        void navigate({ to: "/admin/reservations", search: { property: "casadana", page: 1 } })
      },
      onError: (err) => {
        const message =
          apiErrorCode(err) === "INVALID_CREDENTIALS"
            ? "E-mail ou mot de passe incorrect."
            : "Une erreur est survenue. Réessayez."
        setError("password", { type: "invalid", message })
      },
    }),
  )

  const onSubmit = (values: LoginFormValues) => {
    login(values)
  }

  return (
    <div
      data-agent-hidden
      className="bg-primary flex min-h-screen items-center justify-center px-4"
    >
      <form
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event)
        }}
        noValidate
        className="bg-surface shadow-editorial w-full max-w-sm rounded-xl p-10"
      >
        <p className="text-on-surface-variant text-admin-caps mb-1.5 font-semibold uppercase">
          Casa DaNa &amp; CasAy
        </p>
        <h1 className="text-on-surface text-admin-display mb-6 font-bold">Accès administrateur</h1>

        <Field invalid={Boolean(errors.email?.message)} className="mb-3">
          <FieldLabel>E-mail</FieldLabel>
          <Input
            type="email"
            autoComplete="username"
            {...register("email", { required: REQUIRED })}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </Field>
        <Field invalid={Boolean(errors.password?.message)} className="mb-5">
          <FieldLabel>Mot de passe</FieldLabel>
          <Input
            type="password"
            autoComplete="current-password"
            {...register("password", { required: REQUIRED })}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </Field>

        <Button type="submit" disabled={isPending} className="w-full justify-center">
          {isPending ? "Connexion…" : "Accéder au tableau de bord"}
        </Button>
      </form>
    </div>
  )
}
