import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate } from "@tanstack/react-router"
import { CalendarDays, History, LogOut, Menu, Star, Tag, UserCog, X } from "lucide-react"
import { useState } from "react"
import type { ElementType } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { orpc } from "@/lib/orpc"
import { cn } from "@/lib/utils"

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

const ON_NAVY_CONTROL = buttonVariants({
  variant: "ghost",
  size: "icon-lg",
  className:
    "text-on-primary hover:bg-primary-container hover:text-on-primary focus-visible:ring-on-primary/60 size-11 focus-visible:border-transparent",
})

function AdminBrand({ as: Title = "p" }: { as?: ElementType }) {
  return (
    <div className="px-2">
      <Title className="text-admin-title font-bold">Casa Admin</Title>
      <p className="text-on-primary/60 text-admin-caps mt-1 font-semibold uppercase">
        Interne · non public
      </p>
    </div>
  )
}

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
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
    onNavigate?.()
    logout()
  }

  return (
    <>
      <nav
        aria-label="Administration"
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className="text-on-primary/75 hover:bg-primary-container hover:text-on-primary focus-visible:ring-on-primary/60 text-admin flex items-center gap-2.5 rounded-md px-3 py-2.5 font-medium outline-none focus-visible:ring-2 max-md:min-h-11"
            activeProps={{ className: "bg-white text-primary hover:bg-white hover:text-primary" }}
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-1.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className={cn(FOOTER_ACTION, "max-md:h-11")}
        >
          ↗ Voir le site public
        </a>
        <Button type="button" onClick={handleLogout} className={cn(FOOTER_ACTION, "max-md:h-11")}>
          <LogOut className="size-3.5" />
          Se déconnecter
        </Button>
      </div>
    </>
  )
}

export default function AdminSidebar() {
  return (
    <aside className="bg-primary text-on-primary sticky top-0 hidden h-dvh flex-col gap-6 self-start p-4 md:flex">
      <AdminBrand />
      <AdminNav />
    </aside>
  )
}

export function AdminTopBar() {
  const [open, setOpen] = useState(false)
  const close = () => {
    setOpen(false)
  }

  return (
    <header className="bg-primary text-on-primary sticky top-0 z-20 flex h-14 items-center gap-2 px-2 md:hidden">
      <Drawer open={open} onOpenChange={setOpen} side="left">
        <DrawerTrigger aria-label="Ouvrir le menu" className={ON_NAVY_CONTROL}>
          <Menu className="size-5" />
        </DrawerTrigger>
        <DrawerContent className="bg-primary text-on-primary flex h-dvh w-[min(20rem,85vw)] flex-col gap-6 p-4">
          <div className="flex items-start justify-between">
            <AdminBrand as={DrawerTitle} />
            <DrawerClose aria-label="Fermer le menu" className={ON_NAVY_CONTROL}>
              <X className="size-5" />
            </DrawerClose>
          </div>
          <AdminNav onNavigate={close} />
        </DrawerContent>
      </Drawer>
      <p className="text-admin-title font-bold">Casa Admin</p>
    </header>
  )
}
