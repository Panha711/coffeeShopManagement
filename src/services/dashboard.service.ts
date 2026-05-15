import { api } from "@/services/api";
import type { DashboardStats } from "@/types";

export const dashboardService = {
  async stats(): Promise<DashboardStats> {
    const { data } = await api.get<DashboardStats>("/dashboard");
    return data;
  },
};
