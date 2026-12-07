import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  setSystemTime,
  spyOn,
  test,
} from "bun:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { m } from "@/paraglide/messages"

import type VillaBookingComponent from "./villa-booking"
import { fmt } from "./villa-booking-utils"

const d = (iso: string) => new Date(`${iso}T00:00:00`)

// Nights of 13 and 14 June are booked: a guest may leave on the 13th.
const AVAILABILITY = {
  booked_ranges: [{ check_in: "2030-06-13", check_out: "2030-06-15" }],
  pending_ranges: [],
}

function respond(input: RequestInfo | URL): Response {
  const url = input instanceof Request ? input.url : String(input)
  if (url.includes("/availability")) {
    return Response.json(AVAILABILITY)
  }
  return Response.json({ error: { code: "INTERNAL", message: "" } }, { status: 500 })
}

const fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
  Object.assign(async (input: RequestInfo | URL) => await Promise.resolve(respond(input)), {
    preconnect: globalThis.fetch.preconnect,
  }),
)
let VillaBooking: typeof VillaBookingComponent

beforeAll(async () => {
  setSystemTime(new Date("2030-06-10T12:00:00"))
  // The API client reads its base URL when its module loads, and happy-dom's
  // page has no origin.
  process.env.VITE_API_BASE_URL = "http://localhost"
  ;({ default: VillaBooking } = await import("./villa-booking"))
})

afterAll(() => {
  setSystemTime()
  fetchSpy.mockRestore()
})

function renderBooking() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <VillaBooking
        villaSlug="casadana"
        booking={{ nightly: 85, maxGuests: 6, defaultGuests: 4 }}
      />
    </QueryClientProvider>,
  )
}

function checkInTrigger() {
  return screen.getByRole("button", { name: new RegExp(m.villa_booking_check_in(), "u") })
}

function checkOutTrigger() {
  return screen.getByRole("button", { name: new RegExp(m.villa_booking_check_out(), "u") })
}

function day(iso: string): HTMLElement {
  const cell = document.querySelector<HTMLElement>(
    `[data-slot="calendar-day"][data-value="${iso}"]`,
  )
  if (cell === null) {
    throw new Error(`no calendar day ${iso}`)
  }
  return cell
}

function calendarOpen() {
  return screen.queryByRole("dialog") !== null
}

// The booked nights arrive with the availability query, after the calendar opens.
async function openFrom(trigger: HTMLElement, user: ReturnType<typeof userEvent.setup>) {
  await user.click(trigger)
  await waitFor(() => {
    expect(day("2030-06-14").getAttribute("aria-disabled")).toBe("true")
  })
}

describe("booking dates", () => {
  let user: ReturnType<typeof userEvent.setup>
  beforeEach(() => {
    user = userEvent.setup()
    renderBooking()
  })

  test("a stay can be picked with the keyboard", async () => {
    checkInTrigger().focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("dialog", { name: m.villa_booking_check_in() })).toBeTruthy()
    expect(document.activeElement).toBe(day("2030-06-10"))

    await user.keyboard("{ArrowRight}{Enter}{ArrowRight}{ArrowRight}{Enter}")

    expect(calendarOpen()).toBe(false)
    expect(checkInTrigger().textContent).toContain(fmt(d("2030-06-11")))
    expect(checkOutTrigger().textContent).toContain(fmt(d("2030-06-13")))
    expect(document.activeElement).toBe(checkInTrigger())
  })

  test("a booked night cannot be the arrival", async () => {
    await openFrom(checkInTrigger(), user)
    await user.click(day("2030-06-13"))

    expect(Object.hasOwn(day("2030-06-13").dataset, "rangeStart")).toBe(false)
    expect(checkInTrigger().textContent).toContain(fmt(d("2030-06-10")))
    expect(calendarOpen()).toBe(true)
  })

  test("the departure may fall on the morning of a booked night, not past it", async () => {
    await openFrom(checkInTrigger(), user)
    await user.click(day("2030-06-11"))

    expect(day("2030-06-13").hasAttribute("aria-disabled")).toBe(false)
    expect(day("2030-06-14").getAttribute("aria-disabled")).toBe("true")
    expect(day("2030-06-16").getAttribute("aria-disabled")).toBe("true")

    await user.click(day("2030-06-13"))
    expect(calendarOpen()).toBe(false)
    expect(checkOutTrigger().textContent).toContain(fmt(d("2030-06-13")))
  })

  test("the departure field changes only the departure", async () => {
    await openFrom(checkInTrigger(), user)
    await user.click(day("2030-06-10"))
    await user.click(day("2030-06-11"))

    await openFrom(checkOutTrigger(), user)
    await user.click(day("2030-06-12"))

    expect(calendarOpen()).toBe(false)
    expect(checkInTrigger().textContent).toContain(fmt(d("2030-06-10")))
    expect(checkOutTrigger().textContent).toContain(fmt(d("2030-06-12")))
  })

  test("Escape closes the calendar and returns focus to its field", async () => {
    await openFrom(checkOutTrigger(), user)
    await user.keyboard("{Escape}")

    expect(calendarOpen()).toBe(false)
    expect(document.activeElement).toBe(checkOutTrigger())
  })
})

describe("guests", () => {
  test("stay between one and the villa's maximum", async () => {
    const user = userEvent.setup()
    renderBooking()
    const guests = screen.getByRole("textbox", { name: m.villa_booking_guests_label() })
    const add = screen.getByRole("button", { name: m.villa_booking_aria_add_guest() })
    const remove = screen.getByRole("button", { name: m.villa_booking_aria_remove_guest() })
    expect(guests).toHaveProperty("value", "4")

    await user.click(add)
    await user.click(add)
    await user.click(add)
    expect(guests).toHaveProperty("value", "6")

    await user.clear(guests)
    await user.type(guests, "20{Enter}")
    expect(guests).toHaveProperty("value", "6")

    await user.tripleClick(remove)
    await user.tripleClick(remove)
    expect(guests).toHaveProperty("value", "1")
  })
})
