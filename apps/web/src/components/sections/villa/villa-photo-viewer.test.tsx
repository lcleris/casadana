import { describe, expect, mock, test } from "bun:test"

import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"

import { Button } from "@/components/ui/button"

import VillaPhotoViewer from "./villa-photo-viewer"

const onClose = mock<() => void>()

const PHOTOS = [
  { src: "/a.jpg", label: "Salon" },
  { src: "/b.jpg", label: "Cuisine" },
  { src: "/c.jpg", label: "Terrasse" },
  { src: "/d.jpg", label: "Piscine" },
]

function Harness() {
  const [openAt, setOpenAt] = useState<number | null>(null)
  return (
    <>
      <Button
        type="button"
        onClick={() => {
          setOpenAt(1)
        }}
      >
        open
      </Button>
      <VillaPhotoViewer
        photos={PHOTOS}
        openAt={openAt}
        onClose={() => {
          setOpenAt(null)
        }}
      />
    </>
  )
}

async function openViewer() {
  const user = userEvent.setup()
  render(<Harness />)
  await user.click(screen.getByRole("button", { name: "open" }))
  await screen.findByRole("dialog")
  return user
}

describe("photo viewer", () => {
  test("opens on the chosen photo, named and counted", async () => {
    await openViewer()

    expect(screen.getByText("02 / 04")).toBeTruthy()
    expect(screen.getByRole("group", { name: "Cuisine, photo 2 sur 4" })).toBeTruthy()
    expect(screen.getByRole("dialog", { name: "Cuisine" })).toBeTruthy()
  })

  test("arrow keys move between photos and the counter follows", async () => {
    const user = await openViewer()

    await user.keyboard("{ArrowRight}")
    await waitFor(() => {
      expect(screen.getByText("03 / 04")).toBeTruthy()
    })
    expect(screen.getByRole("dialog", { name: "Terrasse" })).toBeTruthy()

    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    await waitFor(() => {
      expect(screen.getByText("01 / 04")).toBeTruthy()
    })
  })

  test("the next and previous buttons page too", async () => {
    const user = await openViewer()

    await user.click(screen.getByRole("button", { name: "Photo suivante" }))
    await waitFor(() => {
      expect(screen.getByText("03 / 04")).toBeTruthy()
    })
    await user.click(screen.getByRole("button", { name: "Photo précédente" }))
    await waitFor(() => {
      expect(screen.getByText("02 / 04")).toBeTruthy()
    })
  })

  test("Escape closes the viewer and returns focus to the opener", async () => {
    const user = await openViewer()

    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull()
    })
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "open" }))
  })

  test("the close button closes the viewer", async () => {
    const user = await openViewer()

    await user.click(screen.getByRole("button", { name: "Fermer" }))
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })

  test("pressing the backdrop closes the viewer", async () => {
    const user = await openViewer()

    const backdrop = document.querySelector("[data-slot='dialog-backdrop']")
    if (!backdrop) {
      throw new Error("the dialog has no backdrop")
    }
    await user.click(backdrop)
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull()
    })
  })
})

describe("photo viewer with one photo", () => {
  test("shows no paging controls", async () => {
    const user = userEvent.setup()
    render(<VillaPhotoViewer photos={PHOTOS.slice(0, 1)} openAt={0} onClose={onClose} />)
    await screen.findByRole("dialog")

    expect(screen.queryByRole("button", { name: "Photo suivante" })).toBeNull()
    expect(screen.getByText("Galerie")).toBeTruthy()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("dialog", { name: "Salon" })).toBeTruthy()
  })
})
