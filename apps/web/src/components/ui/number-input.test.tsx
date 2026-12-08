import { describe, expect, mock, test } from "bun:test"

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import { Field, FieldLabel } from "./field"
import { NumberInput } from "./number-input"

function Guests({ onCommit }: { onCommit?: (value: number | null) => void }) {
  const [value, setValue] = useState<number | null>(2)
  return (
    <Field>
      <FieldLabel>Voyageurs</FieldLabel>
      <NumberInput
        min={1}
        max={10}
        value={value}
        onValueChange={setValue}
        onValueCommit={onCommit}
      />
    </Field>
  )
}

describe("NumberInput", () => {
  test("is named by its Field label and reads as a spinbutton", () => {
    render(<Guests />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Voyageurs" })
    expect(input.value).toBe("2")
  })

  test("takes an aria-label when there is no visible label", () => {
    render(<NumberInput aria-label="Prix par nuit en euros" defaultValue={80} />)
    expect(screen.getByRole("textbox", { name: "Prix par nuit en euros" })).toBeTruthy()
  })

  test("steps with the arrow keys and stops at the bounds", async () => {
    const user = userEvent.setup()
    render(<Guests />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Voyageurs" })
    await user.tab()

    await user.keyboard("{ArrowUp}")
    expect(input.value).toBe("3")
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}")
    expect(input.value).toBe("1")
    await user.keyboard("{End}")
    expect(input.value).toBe("10")
    await user.keyboard("{ArrowUp}")
    expect(input.value).toBe("10")
  })

  test("clamps a typed value into range once it is committed", async () => {
    const user = userEvent.setup()
    const onCommit = mock((_value: number | null) => {})
    render(<Guests onCommit={onCommit} />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Voyageurs" })

    await user.clear(input)
    await user.type(input, "40")
    await user.tab()
    expect(input.value).toBe("10")
    expect(onCommit.mock.calls.at(-1)?.[0]).toBe(10)
  })

  test("keeps cents when the step is a cent", async () => {
    const user = userEvent.setup()
    render(<NumberInput aria-label="Prix" min={0} step={0.01} defaultValue={0} />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Prix" })

    await user.type(input, "19.99")
    await user.tab()
    expect(input.value).toBe("19.99")
  })

  test("does not group thousands, like the native input it replaces", () => {
    render(<NumberInput aria-label="Prix" defaultValue={1234} />)
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Prix" }).value).toBe("1234")
  })

  test("leaves an empty field empty", async () => {
    const user = userEvent.setup()
    render(<Guests />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Voyageurs" })
    await user.clear(input)
    await user.tab()
    expect(input.value).toBe("")
  })
})
