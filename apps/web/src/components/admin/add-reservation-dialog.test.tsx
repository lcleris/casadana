import { afterAll, beforeEach, describe, expect, spyOn, test } from "bun:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

// The API client reads the page origin when it loads, so give happy-dom one first.
function isHappyWindow(window: object): window is { happyDOM: { setURL: (url: string) => void } } {
  return "happyDOM" in window
}
if (isHappyWindow(globalThis.window)) {
  globalThis.window.happyDOM.setURL("http://localhost/")
}
const { default: AddReservationDialog } = await import("./add-reservation-dialog")

const fetchSpy = spyOn(globalThis, "fetch")

beforeEach(() => {
  fetchSpy.mockClear()
  fetchSpy.mockResolvedValue(Response.json({}, { status: 500 }))
})

afterAll(() => {
  fetchSpy.mockRestore()
})

async function openDialog() {
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AddReservationDialog property="casadana" />
    </QueryClientProvider>,
  )
  await user.click(screen.getByRole("button", { name: "Ajouter une réservation" }))
  await screen.findByRole("dialog")
  return user
}

async function fill(user: ReturnType<typeof userEvent.setup>, label: string, text: string) {
  const field = screen.getByRole("textbox", { name: label })
  await user.clear(field)
  await user.type(field, text)
}

describe("AddReservationDialog", () => {
  test("starts with two guests and names every field", async () => {
    await openDialog()
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Voyageurs" }).value).toBe("2")
    expect(screen.getByRole("textbox", { name: "Arrivée" })).toBeTruthy()
    expect(screen.getByRole("textbox", { name: "Départ" })).toBeTruthy()
  })

  test("sends nothing while a required field is empty", async () => {
    const user = await openDialog()
    await user.click(screen.getByRole("button", { name: "Enregistrer la réservation" }))
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  test("submits the typed dates as ISO strings and the guest count as a number", async () => {
    const user = await openDialog()
    await fill(user, "Nom du voyageur", "Ana Lopez")
    await fill(user, "E-mail", "ana@example.com")
    await fill(user, "Téléphone", "+34600000000")
    await fill(user, "Arrivée", "2026-09-01")
    await user.tab()
    await fill(user, "Départ", "2026-09-05")
    await user.tab()
    await user.type(screen.getByRole("textbox", { name: "Voyageurs" }), "{ArrowUp}")

    await user.click(screen.getByRole("button", { name: "Enregistrer la réservation" }))
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1)
    })

    const request = fetchSpy.mock.calls[0]?.[0]
    expect(request).toBeInstanceOf(Request)
    expect(request instanceof Request ? await request.json() : null).toMatchObject({
      adults: 3,
      check_in: "2026-09-01",
      check_out: "2026-09-05",
      guest_name: "Ana Lopez",
    })
  })
})
