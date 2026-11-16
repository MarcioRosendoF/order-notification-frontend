import { Link, useParams } from "react-router-dom"
import { getErrorMessage, getErrorStatus } from "../api"
import { NotificationList } from "../components/NotificationList"
import { OrderItemsTable } from "../components/OrderItemsTable"
import { PageTitle } from "../components/PageTitle"
import { StatusActions } from "../components/StatusActions"
import { StatusBadge } from "../components/StatusBadge"
import { isUuid } from "../customer"
import { formatDateTime, formatMoney } from "../format"
import { useNotifications, useOrder, useUpdateOrderStatus } from "../queries"

function OrderNotFound() {
  return (
    <>
      <PageTitle title="Order not found" />
      <h1 className="text-xl font-semibold text-gray-900">Order not found</h1>
      <p className="mt-2 text-sm text-gray-600">This order does not exist.</p>
      <Link
        to="/"
        className="mt-4 inline-block text-sm text-blue-600 hover:underline"
      >
        Back to orders
      </Link>
    </>
  )
}

export function OrderDetail() {
  const { id } = useParams()
  const orderId = isUuid(id) ? id : ""
  const order = useOrder(orderId)
  const updateStatus = useUpdateOrderStatus(orderId)
  const notifications = useNotifications({
    orderId: orderId === "" ? undefined : orderId,
    enabled: orderId !== "",
  })

  if (orderId === "") return <OrderNotFound />

  if (order.isPending) {
    return (
      <>
        <PageTitle title="Order" />
        <p className="text-sm text-gray-600">Loading order…</p>
      </>
    )
  }

  if (order.isError) {
    if (getErrorStatus(order.error) === 404) return <OrderNotFound />

    return (
      <>
        <PageTitle title="Order" />
        <div role="alert" className="rounded border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{getErrorMessage(order.error)}</p>
          <button
            type="button"
            onClick={() => order.refetch()}
            className="mt-3 rounded border border-red-300 px-3 py-1.5 text-sm hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      </>
    )
  }

  const { data } = order

  return (
    <>
      <PageTitle title={`Order ${data.id.slice(0, 8)}`} />

      <Link to="/" className="text-sm text-blue-600 hover:underline">
        ← All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Order{" "}
            <span className="font-mono text-base">{data.id.slice(0, 8)}</span>
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600">
            <StatusBadge status={data.status} />
            <span>
              Customer{" "}
              <span className="font-mono text-xs" title={data.customerId}>
                {data.customerId.slice(0, 8)}…
              </span>
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-gray-500">Total</p>
          <p className="text-lg font-semibold tabular-nums">
            {formatMoney(data.totalAmount)}
          </p>
        </div>
      </div>

      {updateStatus.isError && (
        <div
          role="alert"
          className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {getErrorMessage(updateStatus.error)}
        </div>
      )}

      <StatusActions
        status={data.status}
        isPending={updateStatus.isPending}
        onChangeStatus={(next) => updateStatus.mutate(next)}
      />

      <OrderItemsTable items={data.items} />

      <section className="mt-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-600">
            Notifications
          </h2>
          {notifications.isFetching && !notifications.isPending && (
            <span className="text-xs text-gray-500">Updating…</span>
          )}
        </div>

        {notifications.isPending ? (
          <p className="mt-2 text-sm text-gray-600">Loading notifications…</p>
        ) : notifications.isError ? (
          <div
            role="alert"
            className="mt-2 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            <p>{getErrorMessage(notifications.error)}</p>
            <button
              type="button"
              onClick={() => notifications.refetch()}
              className="mt-2 rounded border border-red-300 px-3 py-1 text-sm hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <NotificationList notifications={notifications.data.content} />
            <p className="mt-2 text-xs text-gray-500">
              Updated at {formatDateTime(notifications.dataUpdatedAt)}
            </p>
          </>
        )}
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/notifications?orderId=${data.id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          View all notifications
        </Link>
      </div>
    </>
  )
}
