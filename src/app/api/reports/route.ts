import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/utils/decimal";
import { rangeForPeriod } from "@/lib/date-range";
import type { ReportPeriod, ReportResponse, SalesRow, BestSellerRow } from "@/types";

export async function GET(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("period") ?? "today";
  const period = (["today", "week", "month", "year"] as const).includes(raw as ReportPeriod)
    ? (raw as ReportPeriod)
    : "today";

  const { from, to } = rangeForPeriod(period);

  const [orders, items] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: from, lte: to } },
      select: { id: true, total: true, createdAt: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: from, lte: to } } },
      include: { drink: { select: { id: true, name: true } } },
    }),
  ]);

  const totalRevenue = orders.reduce((s, o) => s + decimalToNumber(o.total), 0);
  const totalOrders = orders.length;

  const dayMap = new Map<string, { orders: Set<string>; revenue: number }>();
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const cur = dayMap.get(key) ?? { orders: new Set<string>(), revenue: 0 };
    cur.orders.add(o.id);
    cur.revenue += decimalToNumber(o.total);
    dayMap.set(key, cur);
  }

  const salesByDay: SalesRow[] = [...dayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({
      date,
      orders: v.orders.size,
      revenue: v.revenue,
    }));

  const sellerMap = new Map<string, { name: string; units: number; revenue: number }>();
  for (const it of items) {
    const cur = sellerMap.get(it.drinkId) ?? { name: it.drink.name, units: 0, revenue: 0 };
    cur.units += it.quantity;
    cur.revenue += decimalToNumber(it.lineTotal);
    sellerMap.set(it.drinkId, cur);
  }

  const bestSellers: BestSellerRow[] = [...sellerMap.entries()]
    .map(([drinkId, v]) => ({
      drinkId,
      name: v.name,
      unitsSold: v.units,
      revenue: v.revenue,
    }))
    .sort((a, b) => b.unitsSold - a.unitsSold);

  const payload: ReportResponse = {
    period,
    from: from.toISOString(),
    to: to.toISOString(),
    totalRevenue,
    totalOrders,
    salesByDay,
    bestSellers,
  };
  return NextResponse.json(payload);
}
