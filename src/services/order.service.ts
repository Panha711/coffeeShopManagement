import { api } from "@/services/api";
import type { OrderItemInput, OrderListPeriod, OrderSort, OrderSummary } from "@/types";

export const orderService = {
  async list(params?: { period?: OrderListPeriod; sort?: OrderSort }): Promise<OrderSummary[]> {
    const { data } = await api.get<OrderSummary[]>("/orders", { params });
    return data;
  },
  async create(payload: { items: OrderItemInput[] }): Promise<OrderSummary> {
    const { data } = await api.post<OrderSummary>("/orders", payload);
    return data;
  },
};
