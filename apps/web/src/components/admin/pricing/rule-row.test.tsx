import { describe, expect, mock, test } from "bun:test"

import type { PatchSeasonRuleRequest, SeasonRule } from "@casa-dana/contract/pricing"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { RuleRow } from "./rule-row"

const rule: SeasonRule = {
  end_date: "2026-08-31",
  id: "1d1c3f64-8d6d-4bd0-9d7e-2f2f4c7c7c10",
  label: "Haute saison",
  price_cents: 15_000,
  start_date: "2026-07-01",
  villa_slug: "casadana",
}

describe("RuleRow price", () => {
  test("shows the price in euros under its own name", () => {
    render(<RuleRow rule={rule} onSave={() => {}} onDelete={() => {}} />)
    const price = screen.getByRole<HTMLInputElement>("textbox", { name: "Prix par nuit en euros" })
    expect(price.value).toBe("150")
  })

  test("sends the committed price in cents, cents included", async () => {
    const user = userEvent.setup()
    const onSave = mock((_patch: PatchSeasonRuleRequest) => {})
    const { unmount } = render(<RuleRow rule={rule} onSave={onSave} onDelete={() => {}} />)
    const price = screen.getByRole("textbox", { name: "Prix par nuit en euros" })

    await user.clear(price)
    await user.type(price, "199.99")
    await user.tab()
    unmount()

    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave.mock.calls[0]?.[0]).toEqual({ price_cents: 19_999 })
  })

  test("does not save when the price was only focused", async () => {
    const user = userEvent.setup()
    const onSave = mock((_patch: PatchSeasonRuleRequest) => {})
    const { unmount } = render(<RuleRow rule={rule} onSave={onSave} onDelete={() => {}} />)

    await user.click(screen.getByRole("textbox", { name: "Prix par nuit en euros" }))
    await user.tab()
    unmount()

    expect(onSave).not.toHaveBeenCalled()
  })
})
