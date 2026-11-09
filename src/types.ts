export type OrderStatus = "PENDING" | "CONFIRMED" | "CANCELLED"

export type NotificationType =
  | "ORDER_PENDING"
  | "ORDER_CONFIRMED"
  | "ORDER_CANCELLED"

export interface OrderItem {
  id: string
  productName: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string
  customerId: string
  status: OrderStatus
  totalAmount: number
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

export interface Notification {
  id: string
  orderId: string
  type: NotificationType
  message: string
  sentAt: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface ApiError {
  status: number
  error: string
  message: string | null
  timestamp: string
}

export interface CreateOrderPayload {
  customerId: string
  items: Array<{
    productName: string
    quantity: number
    unitPrice: number
  }>
}
