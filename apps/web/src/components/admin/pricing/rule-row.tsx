import type { PatchSeasonRuleRequest, SeasonRule } from "@casa-dana/contract/pricing"
import { Trash2 } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { NumberInput } from "@/components/ui/number-input"
import { cn } from "@/lib/utils"

import { amountError, seasonDatesError } from "../validation"
import { centsToEuros, eurosToCents } from "./money"

// Retouching a rule usually means changing several fields in a row: rename it,
// move both dates, set the price. Sending each one the moment it commits turned
// a single edit into four PATCHes — and four lines in the activity log. Field
// commits are accumulated instead and sent as one patch once the row has been
// quiet for this long.
const SAVE_DEBOUNCE_MS = 700

interface RuleRowProps {
  rule: SeasonRule
  onSave: (patch: PatchSeasonRuleRequest) => void
  onDelete: () => void
}

// Once a save lands the refetched rule is the truth, so the input picks up the
// new value, unless the user has edited it since the last sync: a background
// refetch would otherwise wipe what they are typing.
function useSyncedInput<T>(serverValue: T) {
  const [value, setValue] = useState(serverValue)
  const [synced, setSynced] = useState(serverValue)
  if (serverValue !== synced) {
    setSynced(serverValue)
    setValue(value === synced ? serverValue : value)
  }
  return [value, setValue] as const
}

// Shared with the header row in season-rules-card.tsx so the labels line up.
export const RULE_COLUMNS = "sm:grid-cols-[1.4fr_1fr_1fr_0.8fr_2rem]"

export function RuleRow({ rule, onSave, onDelete }: RuleRowProps) {
  const [label, setLabel] = useSyncedInput(rule.label)
  const [startDate, setStartDate] = useSyncedInput(rule.start_date)
  const [endDate, setEndDate] = useSyncedInput(rule.end_date)
  const [price, setPrice] = useSyncedInput<number | null>(centsToEuros(rule.price_cents))

  const [datesError, setDatesError] = useState<string>()
  const [priceError, setPriceError] = useState<string>()

  const pending = useRef<PatchSeasonRuleRequest>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelTimer = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }

  const flush = () => {
    cancelTimer()
    const patch = pending.current
    pending.current = {}
    if (Object.keys(patch).length > 0) {
      onSave(patch)
    }
  }

  // Switching villa or navigating away unmounts the row mid-debounce; the edit
  // the user already made should still land.
  const flushOnUnmount = useEffectEvent(flush)
  useEffect(
    () => () => {
      flushOnUnmount()
    },
    [],
  )

  const queue = (patch: PatchSeasonRuleRequest) => {
    pending.current = { ...pending.current, ...patch }
    cancelTimer()
    timer.current = setTimeout(flush, SAVE_DEBOUNCE_MS)
  }

  const commitLabel = () => {
    const next = label.trim()
    // The schema requires 1..120 chars — an emptied field reverts rather than
    // sending a request the API would reject.
    if (!next) {
      setLabel(rule.label)
      return
    }
    if (next !== rule.label) {
      queue({ label: next })
    }
  }

  const commitPrice = (euros: number | null) => {
    const error = amountError(euros, false)
    setPriceError(error)
    if (error !== undefined) {
      delete pending.current.price_cents
      return
    }
    const cents = eurosToCents(euros)
    setPrice(centsToEuros(cents))
    if (cents !== rule.price_cents) {
      queue({ price_cents: cents })
    }
  }

  // An invalid pair is shown on the row and never sent; the dates are queued
  // together again once the pair is valid.
  const commitDates = (start: string, end: string) => {
    setStartDate(start)
    setEndDate(end)
    const error = seasonDatesError(start, end)
    setDatesError(error)
    if (error !== undefined) {
      delete pending.current.start_date
      delete pending.current.end_date
      return
    }
    queue({
      ...(start !== rule.start_date && { start_date: start }),
      ...(end !== rule.end_date && { end_date: end }),
    })
  }

  // Deleting only opens a confirmation, and the owner may still back out. Send
  // the queued edit now so it is neither lost on "Annuler" nor racing the
  // DELETE and earning a 404 once the owner confirms.
  const handleDelete = () => {
    flush()
    onDelete()
  }

  return (
    <div>
      <div className={cn("grid grid-cols-1 items-center gap-3", RULE_COLUMNS)}>
        <Input
          aria-label="Nom de la règle"
          value={label}
          onChange={(e) => {
            setLabel(e.target.value)
          }}
          onBlur={commitLabel}
        />
        <DatePicker
          aria-label="Date de début"
          value={startDate}
          invalid={datesError !== undefined}
          onValueChange={(start) => {
            commitDates(start, endDate)
          }}
        />
        <DatePicker
          aria-label="Date de fin"
          value={endDate}
          invalid={datesError !== undefined}
          onValueChange={(end) => {
            commitDates(startDate, end)
          }}
        />
        <NumberInput
          min={0}
          step={0.01}
          aria-label="Prix par nuit en euros"
          aria-invalid={priceError !== undefined}
          value={price}
          onValueChange={setPrice}
          onValueCommit={commitPrice}
        />
        <Button
          type="button"
          onClick={handleDelete}
          aria-label="Supprimer la règle"
          variant="ghost-destructive"
          size="icon-sm"
          className="justify-self-start max-md:size-11"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      {(datesError ?? priceError) !== undefined && (
        <p role="alert" className="text-admin-meta text-destructive mt-1.5">
          {datesError ?? priceError}
        </p>
      )}
    </div>
  )
}
