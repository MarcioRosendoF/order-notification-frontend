import { useState } from "react"
import { NavLink } from "react-router-dom"
import { getCustomerId, rotateCustomerId } from "../customer"

const active = "rounded px-2 py-1 text-sm font-medium text-blue-600"
const inactive = "rounded px-2 py-1 text-sm text-gray-600 hover:text-gray-900"

export function NavBar() {
  const [customerId, setCustomerId] = useState(getCustomerId)

  return (
    <header className="border-b border-gray-200 bg-gray-50">
      <nav className="mx-auto flex max-w-[880px] flex-wrap items-center gap-x-6 gap-y-1 px-6 py-3">
        <span className="font-semibold text-gray-900">Order Notifications</span>
        <div className="flex items-center gap-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? active : inactive)}
          >
            Orders
          </NavLink>
          <NavLink
            to="/notifications"
            className={({ isActive }) => (isActive ? active : inactive)}
          >
            Notifications
          </NavLink>
        </div>
        <div className="ml-auto flex items-center gap-1 text-sm text-gray-600">
          <span className="font-mono text-xs" title={customerId}>
            {customerId.slice(0, 8)}…
          </span>
          <button
            type="button"
            onClick={() => setCustomerId(rotateCustomerId())}
            className="rounded px-2 py-1 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Generate new
          </button>
        </div>
      </nav>
    </header>
  )
}
