import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"

import AdminSidebar, { AdminTopBar } from "@/components/admin/admin-sidebar"
import { Toaster } from "@/components/ui/toast"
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
    <div data-agent-hidden className="min-h-screen md:grid md:grid-cols-[236px_1fr]">
      <AdminTopBar />
      <AdminSidebar />
      <main className="min-w-0 px-4 py-6 md:px-10 md:py-8">
        <Outlet />
      </main>
      <Toaster />
    </div>
  )
}
