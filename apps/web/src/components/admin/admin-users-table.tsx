import type { AdminUser } from "@casa-dana/contract/admin"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { useState } from "react"

import { formatDay } from "@/components/admin/dates"
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog"
import { EmptyState } from "@/components/admin/ui/empty-state"
import { QueryBody } from "@/components/admin/ui/query-body"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"

function formatCreatedAt(createdAt: string | undefined): string {
  return createdAt !== undefined && createdAt !== "" ? formatDay(createdAt) : "—"
}

interface UserRowProps {
  user: AdminUser
  isSelf: boolean
  onDelete: (id: string) => void
}

function UserRow({ user, isSelf, onDelete }: UserRowProps) {
  return (
    <tr className="border-outline-variant border-b last:border-0">
      <td className="text-on-surface px-5 py-3 max-md:px-4 max-md:break-words">
        {user.email}
        {isSelf && <span className="text-on-surface-variant ml-2 whitespace-nowrap">(vous)</span>}
      </td>
      <td className="text-on-surface-variant px-5 py-3 font-mono max-md:px-2">
        {formatCreatedAt(user.created_at)}
      </td>
      <td className="px-5 py-3 max-md:px-2">
        {!isSelf && (
          <Button
            type="button"
            onClick={() => {
              if (user.id !== undefined && user.id !== "") {
                onDelete(user.id)
              }
            }}
            aria-label="Supprimer l'administrateur"
            variant="ghost-destructive"
            size="icon-sm"
            className="max-md:size-11"
          >
            <Trash2 className="size-3.5" />
          </Button>
        )}
      </td>
    </tr>
  )
}

export default function AdminUsersTable() {
  const queryClient = useQueryClient()
  const { data: me } = useQuery(orpc.admin.me.queryOptions())
  const query = useQuery(orpc.admin.listUsers.queryOptions())
  const { data } = query
  const users = data?.users ?? []
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const { mutate: deleteUser } = useMutation(
    orpc.admin.deleteUser.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: orpc.admin.listUsers.key() })
        toast("Administrateur supprimé")
      },
      onError: () => {
        toast("Impossible de supprimer l'administrateur")
      },
    }),
  )

  const handleDelete = (id: string) => {
    setPendingDeleteId(id)
  }

  const confirmDelete = () => {
    if (pendingDeleteId !== null) {
      deleteUser({ id: pendingDeleteId })
    }
  }

  return (
    <QueryBody query={query} subject="les comptes administrateurs">
      {users.length === 0 ? (
        <EmptyState message="Aucun compte administrateur pour le moment." />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="text-admin w-full border-collapse md:min-w-[480px]">
            <thead>
              <tr className="border-outline-variant bg-surface-container-low text-on-surface-variant text-admin-caps border-b text-left font-semibold uppercase">
                <th className="px-5 py-2.5 max-md:px-4">E-mail</th>
                <th className="px-5 py-2.5">Ajouté le</th>
                <th className="px-5 py-2.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  isSelf={user.id === me?.id}
                  onDelete={handleDelete}
                />
              ))}
            </tbody>
          </table>
          <ConfirmDialog
            open={pendingDeleteId !== null}
            question="Retirer l'accès de cet administrateur ?"
            onConfirm={confirmDelete}
            onOpenChange={(open) => {
              if (!open) {
                setPendingDeleteId(null)
              }
            }}
          />
        </div>
      )}
    </QueryBody>
  )
}
