import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { StatusBadge } from "./StatusBadge"

describe("StatusBadge", () => {
  it("renders the label for the given status", () => {
    render(<StatusBadge status="CONFIRMED" />)

    expect(screen.getByText("Confirmed")).toBeInTheDocument()
  })
})
