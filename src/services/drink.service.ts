import { api } from "@/services/api";
import type { Drink } from "@/types";

export const drinkService = {
  async list(): Promise<Drink[]> {
    const { data } = await api.get<Drink[]>("/drinks");
    return data;
  },
  async listActive(): Promise<Drink[]> {
    const { data } = await api.get<Drink[]>("/drinks?activeOnly=1");
    return data;
  },
  async create(body: {
    name: string;
    description?: string | null;
    price: number;
    imageUrl?: string | null;
    active?: boolean;
  }): Promise<Drink> {
    const { data } = await api.post<Drink>("/drinks", body);
    return data;
  },
  async update(
    id: string,
    body: Partial<{
      name: string;
      description: string | null;
      price: number;
      imageUrl: string | null;
      active: boolean;
    }>,
  ): Promise<Drink> {
    const { data } = await api.patch<Drink>(`/drinks/${id}`, body);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/drinks/${id}`);
  },
};
