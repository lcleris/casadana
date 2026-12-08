import type { ReactNode } from "react"

interface AdminPageHeaderProps {
  title: string
  description: ReactNode
  actions?: ReactNode
}

export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1 basis-80">
        <h2 className="text-on-surface text-admin-display font-bold">{title}</h2>
        <p className="text-on-surface-variant text-admin mt-1">{description}</p>
      </div>
      {actions !== undefined && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}
