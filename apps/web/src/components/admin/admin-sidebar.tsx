import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate } from "@tanstack/react-router"
import { CalendarDays, History, LogOut, Star, Tag, UserCog } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { orpc } from "@/lib/orpc"

const NAV_ITEMS = [
  { to: "/admin/reservations", label: "Réservations", icon: CalendarDays },
  { to: "/admin/pricing", label: "Tarifs", icon: Tag },
  { to: "/admin/reviews", label: "Avis", icon: Star },
  { to: "/admin/owner", label: "Propriétaire et accès", icon: UserCog },
  { to: "/admin/history", label: "Historique", icon: History },
] as const

const FOOTER_ACTION = buttonVariants({
  variant: "ghost",
  size: "sm",
  className:
    "text-on-primary/65 hover:bg-primary-container hover:text-on-primary focus-visible:ring-on-primary/60 text-admin-meta justify-start font-normal focus-visible:border-transparent",
})

export default function AdminSidebar() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { mutate: logout } = useMutation(
    orpc.admin.logout.mutationOptions({
      onSuccess: () => {
        queryClient.clear()
        void navigate({ to: "/admin/login" })
      },
    }),
  )

  const handleLogout = () => {
    logout()
  }

  return (
    <aside className="bg-primary text-on-primary sticky top-0 flex h-dvh flex-col gap-6 self-start p-4">
      <div className="px-2">
        <p className="text-admin-title font-bold">Casa Admin</p>
        <p className="text-on-primary/60 text-micro tracking-label mt-1 font-mono uppercase">
          Interne · non public
        </p>
      </div>

      <nav
        aria-label="Administration"
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="text-on-primary/75 hover:bg-primary-container hover:text-on-primary focus-visible:ring-on-primary/60 text-admin flex items-center gap-2.5 rounded-md px-3 py-2.5 font-medium outline-none focus-visible:ring-2"
            activeProps={{ className: "bg-white text-primary hover:bg-white hover:text-primary" }}
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-1.5">
        <a href="/" target="_blank" rel="noopener noreferrer" className={FOOTER_ACTION}>
          ↗ Voir le site public
        </a>
        <Button type="button" onClick={handleLogout} className={FOOTER_ACTION}>
          <LogOut className="size-3.5" />
          Se déconnecter
        </Button>
      </div>
    </aside>
  )
}
