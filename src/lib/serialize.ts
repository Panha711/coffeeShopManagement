import type { Admin, Drink, Order, OrderItem } from "@prisma/client";
import { decimalToNumber } from "@/utils/decimal";
import { getSizeLabel, getSugarLabel } from "@/lib/pos-options";
import type { AdminPublic, Drink as DrinkDto, OrderItemLine, OrderSummary } from "@/types";

export function toAdminPublic(a: Admin): AdminPublic {
  return {
    id: a.id,
    email: a.email,
    name: a.name,
    createdAt: a.createdAt.toISOString(),
  };
}

export function toDrinkDto(d: Drink): DrinkDto {
  return {
    id: d.id,
    name: d.name,
    description: d.description,
    price: decimalToNumber(d.price),
    imageUrl: d.imageUrl,
    active: d.active,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  };
}

export function toOrderSummary(
  o: Order & { items: (OrderItem & { drink: Drink })[] },
): OrderSummary {
  return {
    id: o.id,
    total: decimalToNumber(o.total),
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map(
      (i): OrderItemLine => ({
        id: i.id,
        drinkId: i.drinkId,
        drinkName: i.drink.name,
        quantity: i.quantity,
        size: getSizeLabel(i.size),
        sugar: getSugarLabel(i.sugar),
        unitPrice: decimalToNumber(i.unitPrice),
        lineTotal: decimalToNumber(i.lineTotal),
      }),
    ),
  };
}
