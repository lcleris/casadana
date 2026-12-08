import { describe, expect, mock, test } from "bun:test"

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { Pager } from "./pager"

describe("Pager", () => {
  test("renders nothing for a single page", () => {
    render(<Pager page={1} maxPage={1} onPageChange={() => {}} />)
    expect(screen.queryByRole("navigation")).toBeNull()
  })

  test("names the navigation and announces the current page", () => {
    render(<Pager page={2} maxPage={5} onPageChange={() => {}} />)
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy()
    const current = screen.getByText("Page 2 sur 5")
    expect(current.getAttribute("aria-current")).toBe("page")
  })

  test("steps with the keyboard and reports the new page", async () => {
    const user = userEvent.setup()
    const onPageChange = mock((_page: number) => {})
    render(<Pager page={2} maxPage={5} onPageChange={onPageChange} />)

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Précédent/u }))
    await user.keyboard("{Enter}")
    expect(onPageChange.mock.calls.at(-1)?.[0]).toBe(1)

    await user.tab()
    await user.keyboard(" ")
    expect(onPageChange.mock.calls.at(-1)?.[0]).toBe(3)
  })

  test("disables the step that goes past either edge and ignores it", async () => {
    const user = userEvent.setup()
    const onPageChange = mock((_page: number) => {})
    const { rerender } = render(<Pager page={1} maxPage={3} onPageChange={onPageChange} />)

    const previous = screen.getByRole("button", { name: /Précédent/u })
    expect(previous.getAttribute("aria-disabled")).toBe("true")
    expect(
      screen.getByRole("button", { name: /Suivant/u }).getAttribute("aria-disabled"),
    ).toBeNull()
    await user.click(previous)
    expect(onPageChange).not.toHaveBeenCalled()

    rerender(<Pager page={3} maxPage={3} onPageChange={onPageChange} />)
    const next = screen.getByRole("button", { name: /Suivant/u })
    expect(next.getAttribute("aria-disabled")).toBe("true")
    await user.click(next)
    expect(onPageChange).not.toHaveBeenCalled()
  })
})
