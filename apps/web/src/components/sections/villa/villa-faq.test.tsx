import { describe, expect, test } from "bun:test"

import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import VillaFaq from "./villa-faq"

const data = {
  chapter: "FAQ",
  titleLead: "Good to",
  titleItalic: "know",
  intro: "Intro",
  entries: [
    { question: "Check-in time?", answer: "From 4pm." },
    { question: "Pets?", answer: "Not allowed." },
    { question: "Parking?", answer: "Free on site." },
  ],
}

function trigger(name: string) {
  return screen.getByRole("button", { name })
}

describe("VillaFaq", () => {
  test("starts with the first answer open and the others closed", () => {
    render(<VillaFaq data={data} />)
    expect(trigger("Check-in time?").getAttribute("aria-expanded")).toBe("true")
    expect(trigger("Pets?").getAttribute("aria-expanded")).toBe("false")
    expect(screen.getByRole("region", { name: "Check-in time?" })).toBeTruthy()
    expect(screen.queryByRole("region", { name: "Pets?" })).toBeNull()
  })

  test("opens and closes a question by keyboard, leaving the others as they are", async () => {
    const user = userEvent.setup()
    render(<VillaFaq data={data} />)

    trigger("Pets?").focus()
    await user.keyboard("{Enter}")
    expect(trigger("Pets?").getAttribute("aria-expanded")).toBe("true")
    expect(trigger("Check-in time?").getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByRole("region", { name: "Pets?" })).toBeTruthy()

    await user.keyboard(" ")
    expect(trigger("Pets?").getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByRole("region", { name: "Pets?" })).toBeNull()
  })

  test("names each question as a heading", () => {
    render(<VillaFaq data={data} />)
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toContain(
      "Pets?",
    )
  })
})
