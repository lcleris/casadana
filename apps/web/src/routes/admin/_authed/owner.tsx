import { createFileRoute } from "@tanstack/react-router"

import AdminUsersTable from "@/components/admin/admin-users-table"
import CreateAdminUserDialog from "@/components/admin/create-admin-user-dialog"
import { AdminCard } from "@/components/admin/ui/admin-card"

export const Route = createFileRoute("/admin/_authed/owner")({
  component: OwnerPage,
})

function OwnerPage() {
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 className="text-on-surface text-2xl font-bold">Propriétaire et accès</h2>
          <p className="text-on-surface-variant text-admin mt-1">
            Comptes administrateurs ayant accès aux deux propriétés. Les coordonnées de l&apos;hôte
            et les informations de paiement ne sont pas encore gérées ici.
          </p>
        </div>
        <CreateAdminUserDialog />
      </div>

      <AdminCard title="Administrateurs" flush>
        <AdminUsersTable />
      </AdminCard>
    </div>
  )
}
