import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"

import AdminSidebar from "@/components/admin/admin-sidebar"
import { ToastProvider } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"

export const Route = createFileRoute("/admin/_authed")({
  beforeLoad: async ({ context }) => {
    try {
      await context.queryClient.query(orpc.admin.me.queryOptions())
    } catch {
      redirect({ to: "/admin/login", throw: true })
    }
  },
  component: AuthedAdminLayout,
})

function AuthedAdminLayout() {
  return (
    <ToastProvider>
      <div className="grid min-h-screen grid-cols-[236px_1fr]">
        <AdminSidebar />
        <main className="min-w-0 px-10 py-8">
          <Outlet />
        </main>
      </div>
    </ToastProvider>
  )
}
