import { create } from "zustand";
import type { CartCustomization } from "@/components/AddToCartDialog";
import { cartLineKey, unitPriceWithSize } from "@/lib/pos-options";
import { orderService } from "@/services/order.service";
import type { Drink } from "@/types";
import { formatCurrency } from "@/utils/format";

export type PosCartLine = CartCustomization & {
  key: string;
  drink: Drink;
  unitPrice: number;
};

type PosCartState = {
  cart: Record<string, PosCartLine>;
  submitting: boolean;
  error: string | null;
  success: string | null;
  addToCart: (drink: Drink, options: CartCustomization) => void;
  setQty: (key: string, qty: number) => void;
  updateDrink: (drink: Drink) => void;
  clearMessages: () => void;
  submitOrder: () => Promise<void>;
};

export const usePosCartStore = create<PosCartState>((set, get) => ({
  cart: {},
  submitting: false,
  error: null,
  success: null,

  clearMessages: () => set({ error: null, success: null }),

  addToCart: (drink, options) => {
    set({ success: null, error: null });
    const key = cartLineKey(drink.id, options.size, options.sugar);
    const unitPrice = unitPriceWithSize(drink.price, options.size);
    set((state) => {
      const cur = state.cart[key];
      return {
        cart: {
          ...state.cart,
          [key]: {
            key,
            drink,
            size: options.size,
            sugar: options.sugar,
            quantity: (cur?.quantity ?? 0) + options.quantity,
            unitPrice,
          },
        },
      };
    });
  },

  setQty: (key, qty) => {
    set({ success: null, error: null });
    set((state) => {
      if (qty <= 0) {
        const { [key]: _, ...rest } = state.cart;
        return { cart: rest };
      }
      const line = state.cart[key];
      if (!line) return state;
      return { cart: { ...state.cart, [key]: { ...line, quantity: qty } } };
    });
  },

  updateDrink: (drink) => {
    set((state) => {
      const next = { ...state.cart };
      for (const key of Object.keys(next)) {
        if (next[key].drink.id === drink.id) {
          next[key] = { ...next[key], drink };
        }
      }
      return { cart: next };
    });
  },

  submitOrder: async () => {
    const lines = Object.values(get().cart);
    if (lines.length === 0) return;
    set({ submitting: true, error: null, success: null });
    try {
      const order = await orderService.create({
        items: lines.map((l) => ({
          drinkId: l.drink.id,
          quantity: l.quantity,
          size: l.size,
          sugar: l.sugar,
        })),
      });
      set({ cart: {}, success: `Order placed · ${formatCurrency(order.total)}` });
    } catch (e: unknown) {
      const msg =
        typeof e === "object" && e !== null && "response" in e
          ? (e as { response?: { data?: { error?: string } } }).response?.data?.error
          : null;
      set({ error: msg ?? "Could not complete order." });
    } finally {
      set({ submitting: false });
    }
  },
}));

export function selectCartTotal(lines: PosCartLine[]) {
  return lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
}
