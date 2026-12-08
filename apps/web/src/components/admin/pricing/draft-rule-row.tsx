import type { PatchSeasonRuleRequest } from "@casa-dana/contract/pricing"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { NumberInput } from "@/components/ui/number-input"
import { cn } from "@/lib/utils"

import { seasonRuleDraftError } from "../validation"
import { eurosToCents } from "./money"
import { RULE_COLUMNS } from "./rule-row"

interface DraftRuleRowProps {
  initialPrice: number
  saving: boolean
  onSave: (rule: Required<PatchSeasonRuleRequest>) => void
  onDiscard: () => void
}

/** A rule being typed. Nothing reaches the API until "Enregistrer la règle" passes validation. */
export function DraftRuleRow({ initialPrice, saving, onSave, onDiscard }: DraftRuleRowProps) {
  const [label, setLabel] = useState("")
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [price, setPrice] = useState<number | null>(initialPrice)
  const [error, setError] = useState<string>()

  const submit = () => {
    const problem = seasonRuleDraftError({ label, start, end, price })
    setError(problem)
    if (problem === undefined) {
      onSave({
        label: label.trim(),
        start_date: start,
        end_date: end,
        price_cents: eurosToCents(price),
      })
    }
  }

  return (
    <form
      aria-label="Nouvelle règle"
      className="bg-surface-container-low flex flex-col gap-3 rounded-lg p-3"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className={cn("grid grid-cols-1 items-center gap-3", RULE_COLUMNS)}>
        <Input
          aria-label="Nom de la règle"
          autoFocus
          placeholder="Ex. Vacances de Pâques"
          value={label}
          onChange={(e) => {
            setLabel(e.target.value)
          }}
        />
        <DatePicker aria-label="Date de début" value={start} onValueChange={setStart} />
        <DatePicker aria-label="Date de fin" value={end} onValueChange={setEnd} />
        <NumberInput
          min={0}
          step={0.01}
          aria-label="Prix par nuit en euros"
          value={price}
          onValueChange={setPrice}
        />
      </div>
      {error !== undefined && (
        <p role="alert" className="text-admin-meta text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="max-md:h-11 max-md:flex-1">
          {saving ? "Enregistrement…" : "Enregistrer la règle"}
        </Button>
        <Button type="button" variant="outline" onClick={onDiscard} className="max-md:h-11">
          Abandonner
        </Button>
      </div>
    </form>
  )
}
