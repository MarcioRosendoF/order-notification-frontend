import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { getErrorMessage } from "../api"
import { NotificationList } from "../components/NotificationList"
import { PageTitle } from "../components/PageTitle"
import { Pagination } from "../components/Pagination"
import { isUuid } from "../customer"
import { formatDateTime } from "../format"
import { useNotifications } from "../queries"

const INVALID_ORDER_ID = "Order id must be a valid UUID"

const toPage = (value: string | null) => {
  const page = Number(value ?? 0)
  return Number.isInteger(page) && page > 0 ? page : 0
}

export function Notifications() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawOrderId = searchParams.get("orderId") ?? ""
  const orderId = isUuid(rawOrderId) ? rawOrderId : undefined
  const page = toPage(searchParams.get("page"))
  const notifications = useNotifications({ page, orderId })

  const [draft, setDraft] = useState(rawOrderId)
  const [draftError, setDraftError] = useState(
    rawOrderId !== "" && !isUuid(rawOrderId) ? INVALID_ORDER_ID : "",
  )

  const applyFilter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const value = draft.trim()
    if (value !== "" && !isUuid(value)) {
      setDraftError(INVALID_ORDER_ID)
      return
    }

    setDraftError("")
    setSearchParams(value === "" ? {} : { orderId: value })
  }

  const goToPage = (next: number) => {
    const params = new URLSearchParams(searchParams)
    params.delete("page")
    if (next > 0) params.set("page", String(next))
    setSearchParams(params)
  }

  return (
    <>
      <PageTitle title="Notifications" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
        <div className="flex items-center gap-3">
          {notifications.isFetching && !notifications.isPending && (
            <span className="text-sm text-gray-500">Updating…</span>
          )}
          <button
            type="button"
            onClick={() => notifications.refetch()}
            className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Refresh
          </button>
        </div>
      </div>

      <form onSubmit={applyFilter} className="mt-4 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="orderId" className="block text-sm text-gray-600">
            Order id
          </label>
          <input
            id="orderId"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Filter by order id"
            aria-invalid={draftError !== ""}
            className="mt-1 w-72 rounded border border-gray-300 px-2 py-1 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Apply
        </button>
      </form>

      {draftError !== "" && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {draftError}
        </p>
      )}

      <div className="mt-6">
        {notifications.isPending ? (
          <p className="text-sm text-gray-600">Loading notifications…</p>
        ) : notifications.isError ? (
          <div
            role="alert"
            className="rounded border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm text-red-800">
              {getErrorMessage(notifications.error)}
            </p>
            <button
              type="button"
              onClick={() => notifications.refetch()}
              className="mt-3 rounded border border-red-300 px-3 py-1.5 text-sm hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : notifications.data.content.length === 0 ? (
          <p className="text-sm text-gray-600">No notifications found.</p>
        ) : (
          <>
            <NotificationList notifications={notifications.data.content} />
            <Pagination
              number={notifications.data.number}
              first={notifications.data.first}
              last={notifications.data.last}
              onPrevious={() => goToPage(page - 1)}
              onNext={() => goToPage(page + 1)}
            />
            <p className="mt-2 text-xs text-gray-500">
              Updated at {formatDateTime(notifications.dataUpdatedAt)}
            </p>
          </>
        )}
      </div>
    </>
  )
}
