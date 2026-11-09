import axios from "axios"
import type {
  ApiError,
  CreateOrderPayload,
  Notification,
  Order,
  OrderStatus,
  Page,
} from "./types"

const api = axios.create({ baseURL: "/api", timeout: 10_000 })

const PAGE_SIZE = 10

export interface OrdersQuery {
  page: number
  status?: OrderStatus
}

export interface NotificationsQuery {
  page: number
  orderId?: string
}

export async function listOrders({
  page,
  status,
}: OrdersQuery): Promise<Page<Order>> {
  const { data } = await api.get<Page<Order>>("/orders", {
    params: { page, size: PAGE_SIZE, sort: "createdAt,desc", status },
  })
  return data
}

export async function getOrder(id: string): Promise<Order> {
  const { data } = await api.get<Order>(`/orders/${id}`)
  return data
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await api.post<Order>("/orders", payload)
  return data
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<Order> {
  const { data } = await api.patch<Order>(`/orders/${id}/status`, { status })
  return data
}

export async function listNotifications({
  page,
  orderId,
}: NotificationsQuery): Promise<Page<Notification>> {
  const { data } = await api.get<Page<Notification>>("/notifications", {
    params: { page, size: PAGE_SIZE, sort: "sentAt,desc", orderId },
  })
  return data
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

const isApiErrorBody = (data: unknown): data is ApiError =>
  typeof data === "object" && data !== null && "message" in data

export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Something went wrong"
  if (!error.response) return "Could not reach the API"
  if (error.response.status >= 500) {
    return "Something went wrong on the server"
  }
  return isApiErrorBody(error.response.data) && error.response.data.message
    ? error.response.data.message
    : "Something went wrong"
}
