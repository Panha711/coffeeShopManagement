import type { OrderListPeriod, ReportPeriod } from "@/types";

export function rangeForPeriod(period: ReportPeriod, now = new Date()) {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (period === "today") {
    return { from: start, to: end };
  }
  if (period === "week") {
    const s = new Date(start);
    s.setDate(s.getDate() - 6);
    return { from: s, to: end };
  }
  if (period === "month") {
    const s = new Date(start.getFullYear(), start.getMonth(), 1, 0, 0, 0, 0);
    return { from: s, to: end };
  }
  const s = new Date(start.getFullYear(), 0, 1, 0, 0, 0, 0);
  return { from: s, to: end };
}

export function parseOrderListPeriod(raw: string | null): OrderListPeriod {
  const allowed: OrderListPeriod[] = ["all", "today", "week", "month", "year"];
  return allowed.includes(raw as OrderListPeriod) ? (raw as OrderListPeriod) : "all";
}
