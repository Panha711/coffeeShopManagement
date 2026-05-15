import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toDrinkDto } from "@/lib/serialize";

export async function GET(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const activeOnly = searchParams.get("activeOnly") === "1" || searchParams.get("activeOnly") === "true";

  const drinks = await prisma.drink.findMany({
    where: activeOnly ? { active: true } : undefined,
    orderBy: { name: "asc" },
  });
  return NextResponse.json(drinks.map(toDrinkDto));
}

export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: {
    name?: string;
    description?: string | null;
    price?: number;
    imageUrl?: string | null;
    active?: boolean;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = body.name?.trim();
  const price = body.price;
  if (!name || price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    return NextResponse.json({ error: "Valid name and price required" }, { status: 400 });
  }

  const drink = await prisma.drink.create({
    data: {
      name,
      description: body.description ?? null,
      price,
      imageUrl: body.imageUrl ?? null,
      active: body.active ?? true,
    },
  });
  return NextResponse.json(toDrinkDto(drink), { status: 201 });
}
