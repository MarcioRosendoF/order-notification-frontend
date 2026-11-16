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

export function useNotifications({
  page = 0,
  orderId,
  enabled = true,
}: {
  page?: number
  orderId?: string
  enabled?: boolean
}) {
  return useQuery({
    queryKey: ["notifications", { page, orderId }],
    queryFn: () => listNotifications({ page, orderId }),
    refetchInterval: 5000,
    enabled,
  })
}
