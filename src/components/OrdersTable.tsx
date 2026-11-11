import { Link } from "react-router-dom"
import { formatMoney } from "../format"
import type { Order } from "../types"
import { StatusBadge } from "./StatusBadge"

export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-600">
            <th className="px-3 py-2 font-medium">Order</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 text-right font-medium">Items</th>
            <th className="px-3 py-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr
              key={order.id}
              className="border-b border-gray-100 hover:bg-gray-50"
            >
              <td className="px-3 py-2 font-mono text-xs">
                <Link
                  to={`/orders/${order.id}`}
                  className="text-blue-600 hover:underline"
                >
                  {order.id.slice(0, 8)}
                </Link>
              </td>
              <td className="px-3 py-2">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-gray-600">
                {order.items.length}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {formatMoney(order.totalAmount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
