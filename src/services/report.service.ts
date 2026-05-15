import { api } from "@/services/api";
import type { ReportPeriod, ReportResponse } from "@/types";

export const reportService = {
  async get(period: ReportPeriod): Promise<ReportResponse> {
    const { data } = await api.get<ReportResponse>("/reports", { params: { period } });
    return data;
  },
};
