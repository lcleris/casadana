import { describe, expect, test } from "bun:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"

import { orpc } from "@/lib/orpc"

import RatingBreakdownCard from "./rating-breakdown-card"

function renderCard() {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  client.setQueryData(orpc.reviews.meta.queryOptions({ input: { slug: "casadana" } }).queryKey, {
    breakdown: { cleanliness: 4.5, comfort: 3.25, host: null, location: 5, value: null },
    display_avg: 4.2,
    display_count: 4,
  })
  render(
    <QueryClientProvider client={client}>
      <RatingBreakdownCard property="casadana" />
    </QueryClientProvider>,
  )
}

describe("RatingBreakdownCard", () => {
  test("exposes each scored category as a meter on a 0 to 5 scale", () => {
    renderCard()
    const cleanliness = screen.getByRole("meter", { name: "Propreté" })
    expect(cleanliness.getAttribute("aria-valuenow")).toBe("4.5")
    expect(cleanliness.getAttribute("aria-valuemax")).toBe("5")
    expect(screen.getByRole("meter", { name: "Confort" }).getAttribute("aria-valuenow")).toBe(
      "3.25",
    )
  })

  test("fills the bar in proportion to the score and shows it with two decimals", () => {
    renderCard()
    const meter = screen.getByRole("meter", { name: "Propreté" })
    expect(meter.querySelector<HTMLElement>("[data-slot=meter-indicator]")?.style.width).toBe("90%")
    expect(meter.textContent).toContain("4.50")
  })

  test("says an unscored category is not rated yet instead of drawing an empty bar", () => {
    renderCard()
    expect(screen.queryByRole("meter", { name: "Hôte" })).toBeNull()
    expect(screen.getAllByText("Pas encore noté")).toHaveLength(2)
  })
})
