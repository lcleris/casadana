import type { HistoryEvent, HistoryEventType } from "@casa-dana/contract/history"
import { CalendarDays, Circle, Star, Tag, UserCog } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { formatDayTime } from "@/components/admin/dates"

const TYPE_ICONS: Record<HistoryEventType, LucideIcon> = {
  reservation: CalendarDays,
  pricing: Tag,
  review: Star,
  owner: UserCog,
  system: Circle,
}

const TYPE_LABELS: Record<HistoryEventType, string> = {
  reservation: "Réservation",
  pricing: "Tarifs",
  review: "Avis",
  owner: "Propriétaire",
  system: "Système",
}

// The API enum can grow ahead of these maps; an unknown type still renders.
const FALLBACK_ICON = Circle

export default function HistoryTable({ events }: { events: Array<HistoryEvent> }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="text-admin w-full border-collapse md:min-w-[720px]">
        <thead className="max-md:sr-only">
          <tr className="border-outline-variant bg-surface-container-low text-on-surface-variant text-admin-caps border-b text-left font-semibold uppercase">
            <th className="px-5 py-2.5">Quand</th>
            <th className="px-5 py-2.5">Type</th>
            <th className="px-5 py-2.5">Événement</th>
          </tr>
        </thead>
        <tbody className="max-md:block">
          {events.map((event) => {
            const Icon = TYPE_ICONS[event.type] ?? FALLBACK_ICON
            const actor = event.actor_email.trim()
            return (
              <tr
                key={event.id}
                className="border-outline-variant border-b last:border-0 max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-3 max-md:gap-y-1.5 max-md:px-4 max-md:py-3"
              >
                <td className="text-on-surface-variant px-5 py-3 font-mono whitespace-nowrap max-md:p-0">
                  {formatDayTime(event.created_at)}
                </td>
                <td className="px-5 py-3 max-md:p-0">
                  <span className="bg-surface-container-high text-on-surface-variant text-admin-meta inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold capitalize">
                    <Icon className="size-3.5 shrink-0" />
                    {TYPE_LABELS[event.type] ?? event.type}
                  </span>
                </td>
                <td className="text-on-surface px-5 py-3 max-md:basis-full max-md:p-0">
                  {event.message}
                  {actor && (
                    <span className="text-on-surface-variant ml-2 font-mono text-[11.5px]">
                      {actor}
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
