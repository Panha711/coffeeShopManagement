import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { formatOrderApiError } from "@/lib/api-error";
import {
  getSizePriceAddon,
  isValidSize,
  isValidSugar,
} from "@/lib/pos-options";
import { parseOrderListPeriod, rangeForPeriod } from "@/lib/date-range";
import { prisma } from "@/lib/prisma";
import { toOrderSummary } from "@/lib/serialize";
import type { OrderSort } from "@/types";
import { decimalToNumber } from "@/utils/decimal";

type OrderItemBody = {
  drinkId?: string;
  quantity?: number;
  size?: string;
  sugar?: string;
};

export async function GET(req: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const period = parseOrderListPeriod(searchParams.get("period"));
    const sortRaw = searchParams.get("sort");
    const sort: OrderSort = sortRaw === "asc" ? "asc" : "desc";

    const range = period === "all" ? null : rangeForPeriod(period);
    const orders = await prisma.order.findMany({
      where: range ? { createdAt: { gte: range.from, lte: range.to } } : undefined,
      orderBy: { createdAt: sort },
      take: 200,
      include: { items: { include: { drink: true } } },
    });
    return NextResponse.json(orders.map(toOrderSummary));
  } catch (error) {
    const { error: message, status } = formatOrderApiError(error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let body: { items?: OrderItemBody[] };
    try {
      body = (await req.json()) as { items?: OrderItemBody[] };
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const normalized = rawItems
      .map((i) => ({
        drinkId: i.drinkId ?? "",
        quantity: Math.floor(Number(i.quantity)),
        size: i.size ?? "medium",
        sugar: i.sugar ?? "normal",
      }))
      .filter((i) => i.drinkId && i.quantity > 0);

    if (normalized.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    for (const item of normalized) {
      if (!isValidSize(item.size) || !isValidSugar(item.sugar)) {
        return NextResponse.json({ error: "Invalid size or sugar option" }, { status: 400 });
      }
    }

    const drinkIds = [...new Set(normalized.map((i) => i.drinkId))];
    const drinks = await prisma.drink.findMany({
      where: { id: { in: drinkIds }, active: true },
    });
    const drinkMap = new Map(drinks.map((d) => [d.id, d]));
    for (const id of drinkIds) {
      if (!drinkMap.has(id)) {
        return NextResponse.json(
          { error: "One or more drinks are invalid or inactive" },
          { status: 400 },
        );
      }
    }

    const lines = normalized.map((item) => {
      const drink = drinkMap.get(item.drinkId)!;
      const base = decimalToNumber(drink.price);
      const unit = base + getSizePriceAddon(item.size);
      const lineTotal = unit * item.quantity;
      return {
        drinkId: item.drinkId,
        quantity: item.quantity,
        size: item.size,
        sugar: item.sugar,
        unitPrice: unit,
        lineTotal,
      };
    });

    const total = lines.reduce((s, l) => s + l.lineTotal, 0);

    const order = await prisma.$transaction(async (tx) => {
      return tx.order.create({
        data: {
          total,
          status: "completed",
          items: {
            create: lines.map((l) => ({
              drinkId: l.drinkId,
              quantity: l.quantity,
              size: l.size,
              sugar: l.sugar,
              unitPrice: l.unitPrice,
              lineTotal: l.lineTotal,
            })),
          },
        },
        include: { items: { include: { drink: true } } },
      });
    });

    return NextResponse.json(toOrderSummary(order), { status: 201 });
  } catch (error) {
    console.error("[POST /api/orders]", error);
    const { error: message, status } = formatOrderApiError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
