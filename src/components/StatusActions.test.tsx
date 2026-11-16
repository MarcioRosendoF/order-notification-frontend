import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { OrderStatus } from "../types"
import { StatusActions } from "./StatusActions"

const renderActions = (
  status: OrderStatus,
  onChangeStatus = vi.fn<(next: OrderStatus) => void>(),
  isPending = false,
) => {
  render(
    <StatusActions
      status={status}
      isPending={isPending}
      onChangeStatus={onChangeStatus}
    />,
  )
  return onChangeStatus
}

describe("StatusActions", () => {
  it("offers confirm and cancel for a pending order", () => {
    renderActions("PENDING")

    expect(
      screen.getByRole("button", { name: "Confirm order" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Cancel order" }),
    ).toBeInTheDocument()
  })

  it("offers only cancel for a confirmed order", () => {
    renderActions("CONFIRMED")

    expect(
      screen.queryByRole("button", { name: "Confirm order" }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Cancel order" }),
    ).toBeInTheDocument()
  })

  it("renders nothing for a cancelled order", () => {
    const { container } = render(
      <StatusActions status="CANCELLED" isPending={false} onChangeStatus={vi.fn()} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it("confirms before reporting a cancellation", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true)
    const onChangeStatus = renderActions("PENDING")

    await user.click(screen.getByRole("button", { name: "Cancel order" }))

    expect(confirmSpy).toHaveBeenCalledOnce()
    expect(onChangeStatus).toHaveBeenCalledWith("CANCELLED")
    confirmSpy.mockRestore()
  })

  it("keeps the order untouched when the cancellation is dismissed", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false)
    const onChangeStatus = renderActions("PENDING")

    await user.click(screen.getByRole("button", { name: "Cancel order" }))

    expect(onChangeStatus).not.toHaveBeenCalled()
    confirmSpy.mockRestore()
  })

  it("does not ask for confirmation to confirm an order", async () => {
    const user = userEvent.setup()
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false)
    const onChangeStatus = renderActions("PENDING")

    await user.click(screen.getByRole("button", { name: "Confirm order" }))

    expect(confirmSpy).not.toHaveBeenCalled()
    expect(onChangeStatus).toHaveBeenCalledWith("CONFIRMED")
    confirmSpy.mockRestore()
  })

  it("disables the actions while the status is being saved", () => {
    renderActions("PENDING", vi.fn(), true)

    expect(screen.getByRole("button", { name: "Confirm order" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Cancel order" })).toBeDisabled()
    expect(screen.getByText("Updating…")).toBeInTheDocument()
  })
})
