import { formatDateTime } from "../format"
import type { Notification } from "../types"

export function NotificationList({
  notifications,
}: {
  notifications: Notification[]
}) {
  if (notifications.length === 0) {
    return <p className="mt-2 text-sm text-gray-600">No notifications yet.</p>
  }

  return (
    <ul className="mt-2 divide-y divide-gray-100">
      {notifications.map((notification) => (
        <li
          key={notification.id}
          className="flex flex-wrap items-baseline justify-between gap-2 py-2"
        >
          <span className="text-sm text-gray-800">{notification.message}</span>
          <span className="text-xs text-gray-500">
            {formatDateTime(notification.sentAt)}
          </span>
        </li>
      ))}
    </ul>
  )
}
