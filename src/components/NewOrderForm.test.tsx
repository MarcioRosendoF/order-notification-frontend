import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import type { CreateOrderPayload } from "../types"
import { NewOrderForm } from "./NewOrderForm"

const customerId = "11111111-2222-3333-4444-555555555555"

const renderForm = (
  onSubmit = vi.fn<(payload: CreateOrderPayload) => void>(),
) => {
  render(
    <NewOrderForm
      customerId={customerId}
      isSubmitting={false}
      onSubmit={onSubmit}
    />,
  )
  return onSubmit
}

const submit = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "Create order" }))

describe("NewOrderForm", () => {
  it("submits the payload built from the rows", async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(screen.getByLabelText("Product name, item 1"), "  Keyboard  ")
    await user.clear(screen.getByLabelText("Quantity, item 1"))
    await user.type(screen.getByLabelText("Quantity, item 1"), "2")
    await user.type(screen.getByLabelText("Unit price, item 1"), "10.5")
    await submit(user)

    expect(onSubmit).toHaveBeenCalledWith({
      customerId,
      items: [{ productName: "Keyboard", quantity: 2, unitPrice: 10.5 }],
    })
  })

  it("shows the estimated total of the rows", async () => {
    const user = userEvent.setup()
    renderForm()

    await user.clear(screen.getByLabelText("Quantity, item 1"))
    await user.type(screen.getByLabelText("Quantity, item 1"), "3")
    await user.type(screen.getByLabelText("Unit price, item 1"), "19.9")

    expect(screen.getByText(/^Estimated total:/)).toHaveTextContent("59,70")
  })

  it("blocks the submit when the order has no items", async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.click(screen.getByRole("button", { name: "Remove" }))
    await submit(user)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Add at least one item",
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("blocks a quantity below one", async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    const quantity = screen.getByLabelText("Quantity, item 1")
    await user.type(screen.getByLabelText("Product name, item 1"), "Desk")
    await user.clear(quantity)
    await user.type(quantity, "0")
    await user.type(screen.getByLabelText("Unit price, item 1"), "250")
    await submit(user)

    expect(quantity).toBeInvalid()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("reports the missing quantity instead of submitting", async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(screen.getByLabelText("Product name, item 1"), "Desk")
    await user.clear(screen.getByLabelText("Quantity, item 1"))
    await user.type(screen.getByLabelText("Unit price, item 1"), "250")
    await submit(user)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Item 1: quantity must be at least 1",
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("blocks a unit price that is not positive", async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(screen.getByLabelText("Product name, item 1"), "Desk")
    await user.type(screen.getByLabelText("Unit price, item 1"), "0")
    await submit(user)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Item 1: unit price must be positive",
    )
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
