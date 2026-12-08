import { expect, test } from "bun:test"

import { render, screen, waitFor } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { useState } from "react"

import { getCategoryLabel } from "@/constants/gallery-categories.const"
import { getVilla } from "@/constants/villas.const"
import { m } from "@/paraglide/messages"

import { nonEmptyCategories } from "./non-empty-categories"
import VillaGalleryBento from "./villa-gallery-bento"
import VillaLightbox from "./villa-lightbox"

const villa = getVilla("casadana")
if (villa === null) {
  throw new Error("no casadana villa")
}
const { gallery } = villa
const categories = nonEmptyCategories(gallery.images)

function Gallery() {
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState(categories[0] ?? "LIVING_SPACES")
  return (
    <>
      <VillaGalleryBento
        data={gallery}
        onOpenAll={() => {
          setOpen(true)
        }}
      />
      <VillaLightbox
        brand="Casa test"
        open={open}
        category={category}
        images={gallery.images}
        onCategory={setCategory}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}

const agent = createAgent()

test("an agent can find every photo tile by name", () => {
  render(<Gallery />)

  const entries = agent
    .snapshot()
    .filter((entry) => entry.offPage !== true && entry.component !== "more")
  for (const entry of entries) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  }
  const labels = entries.map((entry) => entry.label)
  for (const tile of gallery.tiles) {
    expect(labels, `${tile.caption} is missing from the snapshot`).toContain(tile.caption)
  }
  expect(labels).toContain(gallery.totalLabel)
})

test("an agent can open a photo, page through the others and close it", async () => {
  render(<Gallery />)
  const [tile] = gallery.tiles
  const photos = tile === undefined ? [] : (gallery.images[tile.category] ?? [])
  const [, second] = photos
  if (tile === undefined || second === undefined) {
    throw new Error("the first tile needs a category with two photos")
  }

  const result = await agent.act({
    steps: [
      { ref: tile.caption, action: "press" },
      { ref: m.gallery_title(), action: "next" },
    ],
  })

  expect(result.ok, result.error?.message).toBe(true)
  expect(screen.getByRole("dialog", { name: second.label })).toBeTruthy()

  const closed = await agent.act({ steps: [{ ref: m.gallery_close(), action: "press" }] })
  expect(closed.ok, closed.error?.message).toBe(true)
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull()
  })
})

test("an agent can open the full gallery and switch category", async () => {
  render(<Gallery />)
  const [, other] = categories
  if (other === undefined) {
    throw new Error("the gallery needs two categories")
  }

  const result = await agent.act({
    steps: [
      { ref: gallery.totalLabel, action: "press" },
      { ref: m.villa_lightbox_categories(), action: "setValue", args: [getCategoryLabel(other)] },
    ],
  })

  expect(result.ok, result.error?.message).toBe(true)
  const dialog = screen.getByRole("dialog", { name: "Casa test" })
  const photoShown = (label: string) => dialog.querySelector(`img[alt="${label}"]`) !== null
  for (const photo of gallery.images[other] ?? []) {
    expect(photoShown(photo.label), `${photo.label} is not shown`).toBe(true)
  }
  for (const photo of gallery.images[categories[0] ?? other] ?? []) {
    expect(photoShown(photo.label), `${photo.label} is still shown`).toBe(false)
  }
})
