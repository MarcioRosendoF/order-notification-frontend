import { ALLOWED_TRANSITIONS } from "../status"
import type { OrderStatus } from "../types"

interface Props {
  status: OrderStatus
  isPending: boolean
  onChangeStatus: (next: OrderStatus) => void
}

const labels: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Confirm order",
  CANCELLED: "Cancel order",
}

const style = (next: OrderStatus) =>
  next === "CANCELLED"
    ? "rounded border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    : "rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"

export function StatusActions({ status, isPending, onChangeStatus }: Props) {
  const transitions = ALLOWED_TRANSITIONS[status]

  if (transitions.length === 0) return null

  const request = (next: OrderStatus) => {
    if (
      next === "CANCELLED" &&
      !window.confirm("Cancel this order? This cannot be undone.")
    ) {
      return
    }
    onChangeStatus(next)
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {transitions.map((next) => (
        <button
          key={next}
          type="button"
          disabled={isPending}
          onClick={() => request(next)}
          className={style(next)}
        >
          {labels[next] ?? next}
        </button>
      ))}
      {isPending && <span className="text-sm text-gray-500">Updating…</span>}
    </div>
  )
}
