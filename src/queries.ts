import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { createOrder, getOrder, listNotifications, listOrders, updateOrderStatus } from "./api"
import { isUuid } from "./customer"
import type { CreateOrderPayload, OrderStatus } from "./types"

export function useOrders(page: number, status?: OrderStatus) {
  return useQuery({
    queryKey: ["orders", { page, status }],
    queryFn: () => listOrders({ page, status }),
    placeholderData: keepPreviousData,
  })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrder(id),
    enabled: isUuid(id),
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  })
}

export function useUpdateOrderStatus(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus(id, status),
    onSuccess: (order) => {
      queryClient.setQueryData(["order", order.id], order)
      queryClient.invalidateQueries({ queryKey: ["orders"] })
      queryClient.invalidateQueries({ queryKey: ["notifications"] })
    },
  })
}

export function useNotifications({ orderId }: { orderId?: string }) {
  return useQuery({
    queryKey: ["notifications", { orderId }],
    queryFn: () => listNotifications({ page: 0, orderId }),
    refetchInterval: 5000,
  })
}
