import { useQuery } from "@tanstack/react-query"

import { AdminCard } from "@/components/admin/ui/admin-card"
import { EmptyState } from "@/components/admin/ui/empty-state"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/ui/meter"
import { orpc } from "@/lib/orpc"

const BREAKDOWN_FIELDS = [
  { key: "cleanliness", label: "Propreté" },
  { key: "comfort", label: "Confort" },
  { key: "location", label: "Emplacement" },
  { key: "host", label: "Hôte" },
  { key: "value", label: "Rapport qualité-prix" },
] as const

function CategoryBar({ label, score }: { label: string; score: number | null }) {
  if (score === null) {
    return (
      <div className="text-admin-meta grid grid-cols-[100px_1fr_auto] items-center gap-3">
        <span className="text-on-surface-variant font-semibold">{label}</span>
        <span className="text-on-surface-variant/70 col-span-2 italic">Pas encore noté</span>
      </div>
    )
  }
  return (
    <Meter
      value={score}
      max={5}
      format={(value) => value.toFixed(2)}
      className="text-admin-meta grid grid-cols-[100px_1fr_auto] items-center gap-3"
    >
      <MeterLabel className="text-on-surface-variant font-semibold">{label}</MeterLabel>
      <MeterTrack className="h-1.5 rounded-full">
        <MeterIndicator className="rounded-full" />
      </MeterTrack>
      <MeterValue className="text-on-surface w-9 text-right font-mono" />
    </Meter>
  )
}

interface RatingBreakdownCardProps {
  property: "casadana" | "casacasay"
}

export default function RatingBreakdownCard({ property }: RatingBreakdownCardProps) {
  const { data: meta, isPending } = useQuery(
    orpc.reviews.meta.queryOptions({ input: { slug: property } }),
  )

  return (
    <AdminCard
      title="Détail des notes"
      sub="Calculé à partir des avis publiés — publier ou masquer un avis fait bouger ces chiffres."
      flush={!meta}
    >
      {meta ? (
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10">
          <div className="sm:w-44 sm:shrink-0">
            {/* display_avg reads 0 with nothing approved, so the count is what tells
                an empty villa apart from a genuine average. */}
            {meta.display_count === 0 ? (
              <p className="text-on-surface-variant text-admin">
                Aucun avis publié pour le moment.
              </p>
            ) : (
              <>
                <p className="text-on-surface text-admin-display font-mono font-bold">
                  {meta.display_avg.toFixed(2)}
                  <span className="text-on-surface-variant text-admin-title ml-1 font-normal">
                    /5
                  </span>
                </p>
                <p className="text-on-surface-variant text-admin-meta mt-1.5">
                  Sur {meta.display_count} avis publié{meta.display_count === 1 ? "" : "s"}
                </p>
              </>
            )}
          </div>

          <div className="grid flex-1 gap-3">
            {BREAKDOWN_FIELDS.map(({ key, label }) => (
              <CategoryBar key={key} label={label} score={meta.breakdown[key]} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState message={isPending ? "Chargement…" : "Notes indisponibles."} />
      )}
    </AdminCard>
  )
}
