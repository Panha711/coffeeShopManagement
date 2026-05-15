"use client";

import { useEffect, useMemo, useState } from "react";
import Grid from "@mui/material/Grid";
import { Alert, Card, Stack, Typography } from "@mui/material";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import PosDrinkCard from "@/components/PosDrinkCard";
import PosMenuSkeleton from "@/components/PosMenuSkeleton";
import AddToCartDialog from "@/components/AddToCartDialog";
import { selectCartTotal, usePosCartStore } from "@/store/posCartStore";
import { drinkService } from "@/services/drink.service";
import type { Drink } from "@/types";
import { formatCurrency } from "@/utils/format";

export default function PosPage() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [pickDrink, setPickDrink] = useState<Drink | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const cart = usePosCartStore((s) => s.cart);
  const lines = useMemo(() => Object.values(cart), [cart]);
  const total = useMemo(() => selectCartTotal(lines), [lines]);
  const cartError = usePosCartStore((s) => s.error);
  const cartSuccess = usePosCartStore((s) => s.success);
  const addToCart = usePosCartStore((s) => s.addToCart);
  const updateDrink = usePosCartStore((s) => s.updateDrink);
  const clearMessages = usePosCartStore((s) => s.clearMessages);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await drinkService.listActive();
        if (!cancelled) setDrinks(list);
      } catch {
        if (!cancelled) setLoadError("Could not load menu.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleDrinkPhotoUpdated(updated: Drink) {
    setDrinks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setPickDrink((cur) => (cur?.id === updated.id ? updated : cur));
    updateDrink(updated);
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="New order"
        subtitle="Tap + to add drinks · open Cart in the menu to checkout"
        action={
          <Typography variant="body2" fontWeight={600} color="primary.main">
            {formatCurrency(total)}
          </Typography>
        }
      />

      {loadError && <Alert severity="error">{loadError}</Alert>}
      {cartError && (
        <Alert severity="error" onClose={clearMessages}>
          {cartError}
        </Alert>
      )}
      {cartSuccess && (
        <Alert severity="success" onClose={clearMessages}>
          {cartSuccess}
        </Alert>
      )}

      <AddToCartDialog
        drink={pickDrink}
        open={!!pickDrink}
        onClose={() => setPickDrink(null)}
        onConfirm={(drink, options) => addToCart(drink, options)}
      />

      {loading ? (
        <PosMenuSkeleton />
      ) : drinks.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ShoppingCartOutlinedIcon />}
            title="No drinks"
            description="Enable drinks on the Menu page first."
          />
        </Card>
      ) : (
        <Grid container spacing={2} sx={{ pb: 2 }}>
          {drinks.map((d) => (
            <Grid item xs={12} sm={6} lg={4} key={d.id}>
              <PosDrinkCard
                drink={d}
                onAdd={() => setPickDrink(d)}
                onPhotoUpdated={handleDrinkPhotoUpdated}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
}
