import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/utils/decimal";
import type { DashboardStats } from "@/types";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const dayStart = startOfDay(now);
  const dayEnd = endOfDay(now);
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const [todayOrders, monthOrders, todayItems] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: dayStart, lte: dayEnd } },
      select: { total: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: monthStart, lte: monthEnd } },
      select: { total: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: dayStart, lte: dayEnd } } },
      include: { drink: { select: { name: true } } },
    }),
  ]);

  const todaySales = todayOrders.reduce((s, o) => s + decimalToNumber(o.total), 0);
  const todayOrderCount = todayOrders.length;

  const byDrink = new Map<string, { name: string; units: number }>();
  for (const row of todayItems) {
    const key = row.drinkId;
    const cur = byDrink.get(key) ?? { name: row.drink.name, units: 0 };
    cur.units += row.quantity;
    byDrink.set(key, cur);
  }
  let best: { name: string; units: number } | null = null;
  for (const v of byDrink.values()) {
    if (!best || v.units > best.units) best = { name: v.name, units: v.units };
  }

  const monthlyRevenue = monthOrders.reduce((s, o) => s + decimalToNumber(o.total), 0);

  const payload: DashboardStats = {
    todaySales,
    todayOrders: todayOrderCount,
    bestSellingDrink: best,
    monthlyRevenue,
  };
  return NextResponse.json(payload);
}
