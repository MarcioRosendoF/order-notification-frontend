import { formatMoney } from "../format"
import type { OrderItem } from "../types"

export function OrderItemsTable({ items }: { items: OrderItem[] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-600">
            <th className="px-3 py-2 font-medium">Product</th>
            <th className="px-3 py-2 text-right font-medium">Qty</th>
            <th className="px-3 py-2 text-right font-medium">Unit price</th>
            <th className="px-3 py-2 text-right font-medium">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-gray-100">
              <td className="px-3 py-2">{item.productName}</td>
              <td className="px-3 py-2 text-right tabular-nums text-gray-600">
                {item.quantity}
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-gray-600">
                {formatMoney(item.unitPrice)}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {formatMoney(item.quantity * item.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
