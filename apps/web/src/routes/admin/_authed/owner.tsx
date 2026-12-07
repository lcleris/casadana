import { createFileRoute } from "@tanstack/react-router"

import AdminUsersTable from "@/components/admin/admin-users-table"
import CreateAdminUserDialog from "@/components/admin/create-admin-user-dialog"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { AdminPageHeader } from "@/components/admin/ui/admin-page-header"

export const Route = createFileRoute("/admin/_authed/owner")({
  component: OwnerPage,
})

function OwnerPage() {
  return (
    <div>
      <AdminPageHeader
        title="Propriétaire et accès"
        description={
          <>
            Comptes administrateurs ayant accès aux deux propriétés. Les coordonnées de l&apos;hôte
            et les informations de paiement ne sont pas encore gérées ici.
          </>
        }
        actions={<CreateAdminUserDialog />}
      />

      <AdminCard title="Administrateurs" flush>
        <AdminUsersTable />
      </AdminCard>
    </div>
  )
}
