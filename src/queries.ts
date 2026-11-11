import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { listOrders } from "./api"
import type { OrderStatus } from "./types"

export function useOrders(page: number, status?: OrderStatus) {
  return useQuery({
    queryKey: ["orders", { page, status }],
    queryFn: () => listOrders({ page, status }),
    placeholderData: keepPreviousData,
  })
}
