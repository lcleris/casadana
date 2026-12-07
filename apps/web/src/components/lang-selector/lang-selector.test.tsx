import { describe, expect, test } from "bun:test"

import { render, screen } from "@testing-library/react"

import { LangSelector } from "./index"

describe("LangSelector", () => {
  test("names its trigger so a screen reader can tell what it changes", () => {
    render(<LangSelector />)
    expect(screen.getByRole("combobox", { name: /language|langue|idioma/iu })).toBeTruthy()
  })
})
