import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { getErrorMessage } from "../api"
import { NewOrderForm } from "../components/NewOrderForm"
import { PageTitle } from "../components/PageTitle"
import { getCustomerId } from "../customer"
import { useCreateOrder } from "../queries"

export function NewOrder() {
  const navigate = useNavigate()
  const [customerId] = useState(getCustomerId)
  const createOrder = useCreateOrder()

  return (
    <>
      <PageTitle title="New order" />
      <h1 className="text-xl font-semibold text-gray-900">New order</h1>
      <p className="mt-1 text-sm text-gray-600">
        Customer{" "}
        <span className="font-mono text-xs" title={customerId}>
          {customerId.slice(0, 8)}…
        </span>
      </p>

      {createOrder.isError && (
        <div
          role="alert"
          className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {getErrorMessage(createOrder.error)}
        </div>
      )}

      <NewOrderForm
        customerId={customerId}
        isSubmitting={createOrder.isPending}
        onSubmit={(payload) =>
          createOrder.mutate(payload, {
            onSuccess: (order) => navigate(`/orders/${order.id}`),
          })
        }
      />
    </>
  )
}
