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

import { m } from "@/paraglide/messages"

import type VillaBookingComponent from "./villa-booking"

const AVAILABILITY = {
  booked_ranges: [{ check_in: "2030-06-20", check_out: "2030-06-22" }],
  pending_ranges: [],
}

const CREATED = {
  id: "5f0d9c2e-3b1a-4c55-9d8e-0a1b2c3d4e5f",
  status: "pending",
  created_at: "2030-06-10T12:00:00+00:00",
  villa_slug: "casadana",
  guest_name: "Jane Doe",
  guest_email: "jane@example.com",
  check_in: "2030-06-11",
  check_out: "2030-06-13",
}

const posted: Array<unknown> = []

async function respond(input: RequestInfo | URL): Promise<Response> {
  const request = input instanceof Request ? input : new Request(String(input))
  if (request.url.includes("/availability")) {
    return Response.json(AVAILABILITY)
  }
  if (request.method === "POST" && request.url.endsWith("/api/bookings")) {
    posted.push(await request.json())
    return Response.json(CREATED, { status: 201 })
  }
  return Response.json({ error: { code: "INTERNAL", message: "" } }, { status: 500 })
}

const fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
  Object.assign(async (input: RequestInfo | URL) => await respond(input), {
    preconnect: globalThis.fetch.preconnect,
  }),
)

type Tool = (input: object) => Promise<unknown>
const tools = new Map<string, Tool>()
let VillaBooking: typeof VillaBookingComponent
let agent: typeof import("@/lib/agent").agent
let confirmSpy: ReturnType<typeof spyOn<typeof globalThis, "confirm">>

beforeAll(async () => {
  setSystemTime(new Date("2030-06-10T12:00:00"))
  process.env.VITE_API_BASE_URL = "http://localhost"
  Object.assign(document, {
    modelContext: {
      registerTool: async (tool: { name: string; execute: Tool }) => {
        tools.set(tool.name, tool.execute)
        await Promise.resolve()
      },
    },
  })
  ;({ agent } = await import("@/lib/agent"))
  ;({ default: VillaBooking } = await import("./villa-booking"))
})

afterAll(() => {
  setSystemTime()
  fetchSpy.mockRestore()
})

beforeEach(() => {
  posted.length = 0
  confirmSpy = spyOn(globalThis, "confirm").mockReturnValue(false)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <VillaBooking
        villaSlug="casadana"
        booking={{ nightly: 85, maxGuests: 6, defaultGuests: 4 }}
      />
    </QueryClientProvider>,
  )
})

interface ActResult {
  ok: boolean
  error?: { message: string }
}

function isActResult(value: unknown): value is ActResult {
  return (
    typeof value === "object" && value !== null && "ok" in value && typeof value.ok === "boolean"
  )
}

async function act(...steps: Array<object>): Promise<ActResult> {
  const execute = tools.get("act")
  if (execute === undefined) {
    throw new Error("no WebMCP tool act")
  }
  const result = await execute({ steps })
  if (!isActResult(result)) {
    throw new Error(`act returned ${JSON.stringify(result)}`)
  }
  return result
}

const REQUEST_STEPS = [
  { ref: m.villa_booking_check_in(), action: "press", args: [m.villa_booking_check_in()] },
  { ref: "calendar", action: "setValue", args: [["2030-06-11", "2030-06-13"]] },
  { ref: m.villa_booking_guests_label(), action: "setValue", args: [2] },
  { ref: m.villa_booking_name_label(), action: "setValue", args: ["Jane Doe"] },
  { ref: m.villa_booking_email_label(), action: "setValue", args: ["jane@example.com"] },
  { ref: m.villa_booking_phone_label(), action: "setValue", args: ["+33 6 12 34 56 78"] },
  { ref: m.villa_booking_stay_about_label(), action: "setValue", args: ["Anniversary"] },
]
const SUBMIT = { ref: m.villa_booking_request_book(), action: "press" }

describe("a browser agent on the booking panel", () => {
  test("registers the three WebMCP tools", () => {
    expect([...tools.keys()].toSorted()).toEqual(["act", "query", "snapshot"])
  })

  test("finds every booking control by name", () => {
    const entries = agent
      .snapshot()
      .filter((entry) => entry.offPage !== true && entry.component !== "more")
    for (const entry of entries) {
      expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
    }
    const labels = entries.map((entry) => entry.label)
    for (const label of [
      m.villa_booking_check_in(),
      m.villa_booking_guests_label(),
      m.villa_booking_name_label(),
      m.villa_booking_email_label(),
      m.villa_booking_phone_label(),
      m.villa_booking_stay_about_label(),
      m.villa_booking_request_book(),
    ]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label)
    }
    expect(entries.find((entry) => entry.label === m.villa_booking_request_book())?.confirm).toBe(
      m.villa_booking_agent_confirm(),
    )
  })

  test("sends the request once the person agrees, not before", async () => {
    const filled = await act(...REQUEST_STEPS)
    expect(filled.ok, filled.error?.message).toBe(true)

    const refused = await act(SUBMIT)
    expect(refused.ok).toBe(false)
    expect(confirmSpy).toHaveBeenCalledWith(m.villa_booking_agent_confirm())
    expect(posted).toEqual([])

    confirmSpy.mockReturnValue(true)
    const sent = await act(SUBMIT)
    expect(sent.ok, sent.error?.message).toBe(true)
    await waitFor(() => {
      expect(screen.getByText(m.villa_booking_success_title())).toBeTruthy()
    })
    expect(posted).toEqual([
      {
        villa_slug: "casadana",
        guest_name: "Jane Doe",
        guest_email: "jane@example.com",
        guest_phone: "+33 6 12 34 56 78",
        check_in: "2030-06-11",
        check_out: "2030-06-13",
        adults: 2,
        children: 0,
        message: "Anniversary",
        locale: "fr",
      },
    ])
  })

  test("cannot pick a night that is already booked", async () => {
    const result = await act(
      { ref: m.villa_booking_check_in(), action: "press", args: [m.villa_booking_check_in()] },
      { ref: "calendar", action: "setValue", args: [["2030-06-19", "2030-06-23"]] },
    )
    expect(result.ok).toBe(false)
    expect(
      screen.getByRole("button", { name: new RegExp(m.villa_booking_check_out(), "u") })
        .textContent,
    ).toContain(m.villa_booking_add_date())
  })
})
