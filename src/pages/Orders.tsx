import { useState } from "react"
import { Link } from "react-router-dom"
import { getErrorMessage } from "../api"
import { OrdersTable } from "../components/OrdersTable"
import { PageTitle } from "../components/PageTitle"
import { Pagination } from "../components/Pagination"
import { useOrders } from "../queries"
import type { OrderStatus } from "../types"

const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "CANCELLED"] as const

export function Orders() {
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState<OrderStatus>()
  const orders = useOrders(page, status)

  const changeStatus = (value: string) => {
    setPage(0)
    setStatus(STATUS_OPTIONS.find((option) => option === value))
  }

  return (
    <>
      <PageTitle title="Orders" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-gray-900">Orders</h1>
        <Link
          to="/orders/new"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          New order
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <label htmlFor="status" className="text-sm text-gray-600">
          Status
        </label>
        <select
          id="status"
          value={status ?? ""}
          onChange={(event) => changeStatus(event.target.value)}
          className="rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <option value="">All</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {orders.isFetching && !orders.isPending && (
          <span className="text-sm text-gray-500">Updating…</span>
        )}
      </div>

      <div className="mt-4">
        {orders.isPending ? (
          <p className="text-sm text-gray-600">Loading orders…</p>
        ) : orders.isError ? (
          <div
            role="alert"
            className="rounded border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm text-red-800">
              {getErrorMessage(orders.error)}
            </p>
            <button
              type="button"
              onClick={() => orders.refetch()}
              className="mt-3 rounded border border-red-300 px-3 py-1.5 text-sm hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : orders.data.content.length === 0 ? (
          <p className="text-sm text-gray-600">No orders found.</p>
        ) : (
          <>
            <OrdersTable orders={orders.data.content} />
            <Pagination
              number={orders.data.number}
              first={orders.data.first}
              last={orders.data.last}
              onPrevious={() => setPage((current) => Math.max(0, current - 1))}
              onNext={() => setPage((current) => current + 1)}
            />
          </>
        )}
      </div>
    </>
  )
}
