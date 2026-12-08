import { afterEach, describe, expect, mock, spyOn, test } from "bun:test"

import { render, screen, waitFor } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"

import { getLocale, setLocale } from "@/paraglide/runtime"

import { LangSelector } from "./index"

const agent = createAgent()

afterEach(async () => {
  mock.restore()
  await setLocale("fr", { reload: false })
})

describe("LangSelector", () => {
  test("names its trigger so a screen reader can tell what it changes", () => {
    render(<LangSelector />)
    expect(screen.getByRole("combobox", { name: /language|langue|idioma/iu })).toBeTruthy()
  })

  test("an agent can find it by name and switch the site's language", async () => {
    const reload = spyOn(window.location, "reload").mockImplementation(() => {})
    render(<LangSelector />)

    const entry = agent.snapshot().find((component) => component.component === "select")
    expect(entry?.label).toMatch(/language|langue|idioma/iu)

    // The page reloads in the new language, so the select never re-renders and
    // the step reports that the value did not take. The locale is what counts.
    await agent.act({ steps: [{ ref: entry?.label ?? "", action: "setValue", args: ["ES"] }] })

    await waitFor(() => {
      expect(getLocale()).toBe("es")
    })
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
