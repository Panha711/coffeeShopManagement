/** Stock photos for common menu names (used when no custom image is set). */
export const DEFAULT_DRINK_IMAGES: Record<string, string> = {
  espresso: "https://images.unsplash.com/photo-1510591509098-4ac660a3d9cc?w=800&q=80",
  cappuccino: "https://images.unsplash.com/photo-1572442388796-11668a67e3d9?w=800&q=80",
  latte: "https://images.unsplash.com/photo-1561882468-8940e698785a?w=800&q=80",
  "cold brew": "https://images.unsplash.com/photo-1517487881594-278fdf91a6f0?w=800&q=80",
  "matcha latte": "https://images.unsplash.com/photo-1515823064-6ae043ad2937?w=800&q=80",
  "seasonal special": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
  americano: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80",
  mocha: "https://images.unsplash.com/photo-1578374173705-0c0c5a0e8c90?w=800&q=80",
  macchiato: "https://images.unsplash.com/photo-1559496412-0d551f5c55ae?w=800&q=80",
};

export function resolveDrinkImageUrl(name: string, imageUrl?: string | null): string | null {
  const custom = imageUrl?.trim();
  if (custom) return custom;
  const key = name.trim().toLowerCase();
  return DEFAULT_DRINK_IMAGES[key] ?? null;
}
