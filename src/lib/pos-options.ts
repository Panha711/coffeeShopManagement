export const DRINK_SIZES = [
  { id: "small", label: "Small", priceAddon: 0 },
  { id: "medium", label: "Medium", priceAddon: 0.5 },
  { id: "large", label: "Large", priceAddon: 1 },
] as const;

export const SUGAR_LEVELS = [
  { id: "none", label: "No sugar" },
  { id: "less", label: "Less sugar" },
  { id: "normal", label: "Normal" },
  { id: "extra", label: "Extra sugar" },
] as const;

export type DrinkSizeId = (typeof DRINK_SIZES)[number]["id"];
export type SugarLevelId = (typeof SUGAR_LEVELS)[number]["id"];

const sizeMap = new Map(DRINK_SIZES.map((s) => [s.id, s]));
const sugarMap = new Map(SUGAR_LEVELS.map((s) => [s.id, s]));

export function isValidSize(id: string): id is DrinkSizeId {
  return sizeMap.has(id as DrinkSizeId);
}

export function isValidSugar(id: string): id is SugarLevelId {
  return sugarMap.has(id as SugarLevelId);
}

export function getSizeLabel(id: string): string {
  return sizeMap.get(id as DrinkSizeId)?.label ?? id;
}

export function getSugarLabel(id: string): string {
  return sugarMap.get(id as SugarLevelId)?.label ?? id;
}

export function getSizePriceAddon(id: string): number {
  return sizeMap.get(id as DrinkSizeId)?.priceAddon ?? 0;
}

export function unitPriceWithSize(basePrice: number, sizeId: string): number {
  return basePrice + getSizePriceAddon(sizeId);
}

export function cartLineKey(drinkId: string, size: string, sugar: string): string {
  return `${drinkId}|${size}|${sugar}`;
}
