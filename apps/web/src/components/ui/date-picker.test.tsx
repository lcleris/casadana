import { describe, expect, mock, test } from "bun:test"

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import { DatePicker } from "./date-picker"

function Controlled({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState("2026-07-01")
  return (
    <DatePicker
      aria-label="Date de début"
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

function input() {
  return screen.getByRole<HTMLInputElement>("textbox", { name: "Date de début" })
}

describe("DatePicker", () => {
  test("is named by its aria-label and opens with a button named in French", () => {
    render(<Controlled />)
    expect(input()).toBeTruthy()
    expect(screen.getByRole("button", { name: "Choisir une date" })).toBeTruthy()
  })

  test("reports a typed date as an ISO string once committed with Enter", async () => {
    const user = userEvent.setup()
    const onChange = mock((_value: string) => {})
    render(<Controlled onChange={onChange} />)

    await user.clear(input())
    await user.type(input(), "2026-08-15{Enter}")
    expect(onChange.mock.calls.at(-1)?.[0]).toBe("2026-08-15")
  })

  test("keeps the previous value and marks the field invalid for text that is no date", async () => {
    const user = userEvent.setup()
    const onChange = mock((_value: string) => {})
    render(<Controlled onChange={onChange} />)

    await user.clear(input())
    await user.type(input(), "pas une date{Enter}")
    expect(onChange).not.toHaveBeenCalled()
    expect(input().getAttribute("aria-invalid")).toBe("true")
  })

  test("reports an emptied field as an empty string, like a native date input", async () => {
    const user = userEvent.setup()
    const onChange = mock((_value: string) => {})
    render(<Controlled onChange={onChange} />)

    await user.clear(input())
    await user.keyboard("{Enter}")
    expect(onChange.mock.calls.at(-1)?.[0]).toBe("")
  })

  test("picks a day from the calendar by keyboard", async () => {
    const user = userEvent.setup()
    const onChange = mock((_value: string) => {})
    render(<Controlled onChange={onChange} />)

    await user.tab()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Choisir une date" }))
    await user.keyboard("{Enter}")
    expect(await screen.findByRole("dialog", { name: "Choisir une date" })).toBeTruthy()

    await user.keyboard("{ArrowDown}{Enter}")
    expect(onChange.mock.calls.at(-1)?.[0]).toBe("2026-07-08")
  })
})
