import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toDrinkDto } from "@/lib/serialize";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Params) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  let body: Partial<{
    name: string;
    description: string | null;
    price: number;
    imageUrl: string | null;
    active: boolean;
  }>;
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const existing = await prisma.drink.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: Prisma.DrinkUpdateInput = {};
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.description !== undefined) data.description = body.description;
  if (body.price !== undefined) {
    if (Number.isNaN(Number(body.price)) || Number(body.price) < 0) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }
    data.price = body.price;
  }
  if (body.imageUrl !== undefined) data.imageUrl = body.imageUrl;
  if (body.active !== undefined) data.active = Boolean(body.active);

  const drink = await prisma.drink.update({ where: { id }, data });
  return NextResponse.json(toDrinkDto(drink));
}

export async function DELETE(_req: Request, ctx: Params) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const existing = await prisma.drink.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const linked = await prisma.orderItem.count({ where: { drinkId: id } });
  if (linked > 0) {
    return NextResponse.json(
      { error: "This drink appears on past orders. Disable it instead of deleting." },
      { status: 409 },
    );
  }

  await prisma.drink.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
