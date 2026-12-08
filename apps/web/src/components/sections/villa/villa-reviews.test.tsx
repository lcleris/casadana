import { describe, expect, test } from "bun:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"

import type { VillaData } from "@/constants/villas.const"
import { orpc } from "@/lib/orpc"

import VillaReviews from "./villa-reviews"

const data: VillaData["reviews"] = {
  barLabels: ["Cleanliness", "Comfort", "Location", "Host", "Value"],
  chapter: "Reviews",
  description: "Guests write",
  titleLead: "What",
  titleItalic: "guests say",
}

const input = { slug: "casadana" }

function renderReviews() {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  client.setQueryData(orpc.reviews.meta.queryOptions({ input }).queryKey, {
    breakdown: { cleanliness: 4.8, comfort: 4, host: null, location: 5, value: 3.5 },
    display_avg: 4.6,
    display_count: 2,
  })
  client.setQueryData(orpc.reviews.listVilla.queryOptions({ input }).queryKey, {
    reviews: [
      {
        author_name: "Ana",
        body: "Lovely",
        booking_id: null,
        created_at: "2026-01-01T00:00:00Z",
        featured: false,
        id: "7f6e4f0a-3b1c-4f43-9a52-0d3a0b3c8a11",
        meta: "Madrid",
        rating: 5,
        source: "website",
        status: "approved",
        villa_slug: "casadana",
      },
    ],
  })
  render(
    <QueryClientProvider client={client}>
      <VillaReviews villaSlug="casadana" data={data} />
    </QueryClientProvider>,
  )
}

describe("VillaReviews breakdown", () => {
  test("shows a named meter per scored category, out of 5", () => {
    renderReviews()
    const cleanliness = screen.getByRole("meter", { name: "Cleanliness" })
    expect(cleanliness.getAttribute("aria-valuenow")).toBe("4.8")
    expect(cleanliness.getAttribute("aria-valuemax")).toBe("5")
    expect(cleanliness.textContent).toContain("4.8")
  })

  test("drops a category nobody rated rather than drawing it at zero", () => {
    renderReviews()
    expect(screen.queryByRole("meter", { name: "Host" })).toBeNull()
    expect(screen.getAllByRole("meter")).toHaveLength(4)
  })

  test("fills each bar in proportion to its score", () => {
    renderReviews()
    const fill = screen
      .getByRole("meter", { name: "Value" })
      .querySelector<HTMLElement>("[data-slot=meter-indicator]")
    expect(fill?.style.width).toBe("70%")
  })
})
