import { useState } from "react"
import { formatMoney } from "../format"
import type { CreateOrderPayload } from "../types"

interface Row {
  key: string
  productName: string
  quantity: string
  unitPrice: string
}

interface Props {
  customerId: string
  isSubmitting: boolean
  onSubmit: (payload: CreateOrderPayload) => void
}

const input =
  "rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"

const emptyRow = (): Row => ({
  key: crypto.randomUUID(),
  productName: "",
  quantity: "1",
  unitPrice: "",
})

const rowErrors = (row: Row, index: number): string[] => {
  const errors: string[] = []
  const label = `Item ${index + 1}`
  const quantity = Number(row.quantity)
  const unitPrice = Number(row.unitPrice)

  if (row.productName.trim() === "") {
    errors.push(`${label}: product name is required`)
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.push(`${label}: quantity must be at least 1`)
  }
  if (!(unitPrice > 0)) {
    errors.push(`${label}: unit price must be positive`)
  }

  return errors
}

export function NewOrderForm({ customerId, isSubmitting, onSubmit }: Props) {
  const [rows, setRows] = useState<Row[]>(() => [emptyRow()])
  const [submitted, setSubmitted] = useState(false)

  const errors = [
    ...(rows.length === 0 ? ["Add at least one item"] : []),
    ...rows.flatMap(rowErrors),
  ]

  const estimate = rows.reduce((sum, row) => {
    const quantity = Number(row.quantity)
    const unitPrice = Number(row.unitPrice)
    if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) return sum
    return sum + quantity * unitPrice
  }, 0)

  const updateRow = (key: string, patch: Partial<Row>) =>
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    )

  const submit = () => {
    setSubmitted(true)
    if (errors.length > 0) return

    onSubmit({
      customerId,
      items: rows.map((row) => ({
        productName: row.productName.trim(),
        quantity: Number(row.quantity),
        unitPrice: Number(row.unitPrice),
      })),
    })
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      className="mt-6"
    >
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={row.key} className="flex flex-wrap items-center gap-2">
            <input
              aria-label={`Product name, item ${index + 1}`}
              placeholder="Product name"
              value={row.productName}
              onChange={(event) =>
                updateRow(row.key, { productName: event.target.value })
              }
              className={`min-w-[180px] flex-1 ${input}`}
            />
            <input
              aria-label={`Quantity, item ${index + 1}`}
              type="number"
              min="1"
              step="1"
              value={row.quantity}
              onChange={(event) =>
                updateRow(row.key, { quantity: event.target.value })
              }
              className={`w-20 ${input}`}
            />
            <input
              aria-label={`Unit price, item ${index + 1}`}
              type="number"
              min="0"
              step="0.01"
              placeholder="Unit price"
              value={row.unitPrice}
              onChange={(event) =>
                updateRow(row.key, { unitPrice: event.target.value })
              }
              className={`w-32 ${input}`}
            />
            <button
              type="button"
              onClick={() =>
                setRows((current) =>
                  current.filter((candidate) => candidate.key !== row.key),
                )
              }
              className="rounded px-2 py-1 text-sm text-gray-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setRows((current) => [...current, emptyRow()])}
        className="mt-3 rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
      >
        Add item
      </button>

      {submitted && errors.length > 0 && (
        <div
          role="alert"
          className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <ul className="list-inside list-disc space-y-1">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
        <p className="text-sm text-gray-600">
          Estimated total:{" "}
          <span className="font-medium text-gray-900">
            {formatMoney(estimate)}
          </span>
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          {isSubmitting ? "Creating…" : "Create order"}
        </button>
      </div>
    </form>
  )
}
