import type { PatchSeasonRuleRequest, SeasonRule } from "@casa-dana/contract/pricing"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useState } from "react"
import type { ReactNode } from "react"

import { formatStayPhrase } from "@/components/admin/dates"
import { AdminCard } from "@/components/admin/ui/admin-card"
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog"
import { EmptyState } from "@/components/admin/ui/empty-state"
import { QueryBody } from "@/components/admin/ui/query-body"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { orpc } from "@/lib/orpc"
import { cn } from "@/lib/utils"

import { defaultBasePriceCents } from "./defaults"
import type { Property } from "./defaults"
import { DraftRuleRow } from "./draft-rule-row"
import { centsToEuroInput } from "./money"
import { RULE_COLUMNS, RuleRow } from "./rule-row"

// Same default as the base-rate card, so a villa nobody has configured yet
// still starts its first rule on a real price instead of €0.
function newRulePriceCents(configuredBasePrice: number | undefined, property: Property): number {
  return configuredBasePrice !== undefined && configuredBasePrice !== 0
    ? configuredBasePrice
    : defaultBasePriceCents(property)
}

const NO_RULES: Array<SeasonRule> = []

interface SeasonRulesContentProps {
  rules: Array<SeasonRule> | undefined
  draft: ReactNode
  onSave: (id: string, patch: PatchSeasonRuleRequest) => void
  onDelete: (rule: SeasonRule) => void
}

function SeasonRulesContent({
  rules = NO_RULES,
  draft,
  onSave,
  onDelete,
}: SeasonRulesContentProps) {
  if (rules.length === 0 && draft === null) {
    return <EmptyState message="Aucune règle saisonnière pour le moment." />
  }
  return (
    <div className="flex flex-col gap-3 p-5">
      <div
        aria-hidden
        className={cn(
          "text-on-surface-variant text-admin-caps hidden gap-3 font-semibold uppercase sm:grid",
          RULE_COLUMNS,
        )}
      >
        <span>Nom</span>
        <span>Début</span>
        <span>Fin</span>
        <span>Prix / nuit (€)</span>
      </div>
      {draft}
      {rules.map((rule) => (
        <RuleRow
          key={rule.id}
          rule={rule}
          onSave={(patch) => {
            onSave(rule.id, patch)
          }}
          onDelete={() => {
            onDelete(rule)
          }}
        />
      ))}
    </div>
  )
}

interface SeasonRulesCardProps {
  property: Property
}

export default function SeasonRulesCard({ property }: SeasonRulesCardProps) {
  const queryClient = useQueryClient()
  const [pendingDelete, setPendingDelete] = useState<SeasonRule | null>(null)
  const [draftFor, setDraftFor] = useState<Property | null>(null)
  const query = useQuery(orpc.pricing.listSeasonRules.queryOptions({ input: { slug: property } }))
  // Deduped with the base-pricing card's own query; a new rule starts at the
  // villa's current base price.
  const { data: settings } = useQuery(
    orpc.pricing.getSettings.queryOptions({ input: { slug: property } }),
  )

  // The slug is baked into the URL-shaped query key, so it has to be passed
  // here — a no-arg call would build a key matching nothing.
  const rulesQueryKey = orpc.pricing.listSeasonRules.key({ input: { slug: property } })

  const { mutate: createRule, isPending: creating } = useMutation(
    orpc.pricing.createSeasonRule.mutationOptions({
      onSuccess: () => {
        setDraftFor(null)
        void queryClient.invalidateQueries({ queryKey: rulesQueryKey })
        toast("Règle ajoutée")
      },
      onError: () => {
        toast("Impossible d'ajouter la règle")
      },
    }),
  )

  const { mutate: patchRule } = useMutation(
    orpc.pricing.patchSeasonRule.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: rulesQueryKey })
        toast("Règle mise à jour")
      },
      onError: () => {
        toast("Impossible de mettre à jour la règle")
      },
    }),
  )

  const { mutate: deleteRule } = useMutation(
    orpc.pricing.deleteSeasonRule.mutationOptions({
      onSuccess: (_data, { id }) => {
        const rule = query.data?.rules.find((r) => r.id === id)
        if (rule !== undefined) {
          toast(`Règle « ${rule.label} » supprimée`)
        }
        void queryClient.invalidateQueries({ queryKey: rulesQueryKey })
      },
      onError: () => {
        toast("Impossible de supprimer la règle")
      },
    }),
  )

  const handleSave = (id: string, patch: PatchSeasonRuleRequest) => {
    patchRule({ id, ...patch })
  }

  return (
    <AdminCard
      title="Règles saisonnières"
      sub="Sur une date couverte par plusieurs règles, la plus chère l'emporte."
      flush
      action={
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={draftFor === property}
          onClick={() => {
            setDraftFor(property)
          }}
        >
          <Plus />
          Ajouter une règle
        </Button>
      }
    >
      <QueryBody query={query} subject="les règles saisonnières">
        <SeasonRulesContent
          rules={query.data?.rules}
          draft={
            draftFor === property ? (
              <DraftRuleRow
                initialPrice={centsToEuroInput(
                  newRulePriceCents(settings?.base_price_cents, property),
                )}
                saving={creating}
                onSave={(rule) => {
                  createRule({ slug: property, ...rule })
                }}
                onDiscard={() => {
                  setDraftFor(null)
                }}
              />
            ) : null
          }
          onSave={handleSave}
          onDelete={setPendingDelete}
        />
      </QueryBody>
      <ConfirmDialog
        open={pendingDelete !== null}
        question={`Supprimer la règle « ${pendingDelete?.label ?? ""} » ?`}
        body={
          pendingDelete === null
            ? undefined
            : `Période ${formatStayPhrase(pendingDelete.start_date, pendingDelete.end_date)}. Ces nuits seront facturées selon une autre règle ou au tarif de base.`
        }
        confirmLabel="Supprimer la règle"
        onConfirm={() => {
          if (pendingDelete !== null) {
            deleteRule({ id: pendingDelete.id })
          }
        }}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null)
          }
        }}
      />
    </AdminCard>
  )
}
