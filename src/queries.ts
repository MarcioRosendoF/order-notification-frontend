import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { createOrder, listOrders } from "./api"
import type { CreateOrderPayload, OrderStatus } from "./types"

export function useOrders(page: number, status?: OrderStatus) {
  return useQuery({
    queryKey: ["orders", { page, status }],
    queryFn: () => listOrders({ page, status }),
    placeholderData: keepPreviousData,
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  })
}
