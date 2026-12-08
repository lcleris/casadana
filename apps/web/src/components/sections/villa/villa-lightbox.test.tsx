import { describe, expect, mock, test } from "bun:test"

import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import type { GalleryCategory } from "@/constants/gallery-categories.const"
import type { GalleryEntry } from "@/constants/villas.const"

import VillaLightbox from "./villa-lightbox"

const onClose = mock<() => void>()

function entries(category: GalleryCategory, labels: Array<string>): Array<GalleryEntry> {
  return labels.map((label) => ({ src: `/${label}.jpg`, label, category }))
}

const IMAGES: Record<GalleryCategory, Array<GalleryEntry>> = {
  LIVING_SPACES: entries("LIVING_SPACES", ["Salon", "Coin lecture"]),
  BEDROOMS: entries("BEDROOMS", ["Suite", "Chambre 2", "Lits jumeaux"]),
  BATHROOMS: [],
  KITCHEN: entries("KITCHEN", ["Cuisine"]),
  OUTDOOR: [],
  DINING: [],
  UTILITY: [],
}

function Harness() {
  const [category, setCategory] = useState<GalleryCategory>("LIVING_SPACES")
  return (
    <VillaLightbox
      brand="Casa Test"
      open
      category={category}
      images={IMAGES}
      onCategory={setCategory}
      onClose={onClose}
    />
  )
}

function visiblePhotos(): Array<string> {
  const dialog = screen.getByRole("dialog", { name: "Casa Test" })
  return within(dialog)
    .getAllByRole("img")
    .map((img) => img.getAttribute("alt") ?? "")
}

describe("lightbox category filter", () => {
  test("lists only categories that have photos, the current one checked", async () => {
    render(<Harness />)
    const filter = await screen.findByRole("radiogroup", { name: "Catégories de photos" })

    const radios = within(filter).getAllByRole("radio")
    expect(radios.map((radio) => radio.textContent)).toEqual([
      "Espaces de vie",
      "Chambres",
      "Cuisine",
    ])
    expect(radios.map((radio) => radio.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "false",
    ])
  })

  test("choosing a category swaps the photos shown", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await screen.findByRole("radiogroup")
    expect(visiblePhotos()).toEqual(["Salon", "Coin lecture"])

    await user.click(screen.getByRole("radio", { name: "Chambres" }))

    await waitFor(() => {
      expect(visiblePhotos()).toEqual(["Suite", "Chambre 2", "Lits jumeaux"])
    })
    expect(screen.getByRole("radio", { name: "Chambres" }).getAttribute("aria-checked")).toBe(
      "true",
    )
  })

  test("arrow keys move the choice from the keyboard", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const checked = await screen.findByRole("radio", { name: "Espaces de vie" })
    checked.focus()

    await user.keyboard("{ArrowRight}{ArrowRight}")

    await waitFor(() => {
      expect(visiblePhotos()).toEqual(["Cuisine"])
    })
  })

  test("opening a photo shows it in the viewer, Escape returns to the grid", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const tile = await screen.findByRole("button", { name: /Coin lecture/u })

    await user.click(tile)
    expect(await screen.findByText("02 / 02")).toBeTruthy()

    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByText("02 / 02")).toBeNull()
    })
    expect(screen.getByRole("dialog", { name: "Casa Test" })).toBeTruthy()
    expect(document.activeElement).toBe(tile)
  })
})
