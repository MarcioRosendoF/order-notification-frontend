import type { OrderStatus } from "./types"

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["CANCELLED"],
  CANCELLED: [],
}

const LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
}

export const canTransition = (from: OrderStatus, to: OrderStatus) =>
  ALLOWED_TRANSITIONS[from].includes(to)

export const statusLabel = (status: OrderStatus) => LABELS[status]
