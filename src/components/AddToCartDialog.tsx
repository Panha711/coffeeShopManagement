"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import CloseIcon from "@mui/icons-material/Close";
import DrinkImage from "@/components/DrinkImage";
import {
  DRINK_SIZES,
  SUGAR_LEVELS,
  type DrinkSizeId,
  type SugarLevelId,
  unitPriceWithSize,
} from "@/lib/pos-options";
import type { Drink } from "@/types";
import { formatCurrency } from "@/utils/format";

export type CartCustomization = {
  size: DrinkSizeId;
  sugar: SugarLevelId;
  quantity: number;
};

type Props = {
  drink: Drink | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (drink: Drink, options: CartCustomization) => void;
};

const MAX_QTY = 10;

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
      {children}
    </Typography>
  );
}

export default function AddToCartDialog({ drink, open, onClose, onConfirm }: Props) {
  const [size, setSize] = useState<DrinkSizeId>("medium");
  const [sugar, setSugar] = useState<SugarLevelId>("normal");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (open) {
      setSize("medium");
      setSugar("normal");
      setQty(1);
    }
  }, [open, drink?.id]);

  if (!drink) return null;

  const unitPrice = unitPriceWithSize(drink.price, size);
  const lineTotal = unitPrice * qty;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 24px 48px rgba(15, 23, 42, 0.12)",
        },
      }}
    >
      <DialogContent sx={{ p: 0 }}>
        {/* Header */}
        <Stack direction="row" spacing={1.5} sx={{ p: 2, pb: 1.5, alignItems: "flex-start" }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: 2,
              overflow: "hidden",
              flexShrink: 0,
              bgcolor: "grey.100",
            }}
          >
            <DrinkImage
              key={`${drink.id}-${drink.imageUrl ?? ""}`}
              src={drink.imageUrl}
              alt={drink.name}
              height={72}
              name={drink.name}
              rounded
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>
            <Typography variant="h6" fontWeight={700} lineHeight={1.25}>
              {drink.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              from {formatCurrency(drink.price)}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} aria-label="Close" sx={{ mt: -0.5, mr: -0.5 }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>

        <Stack spacing={2} sx={{ px: 2, pb: 2 }}>
          {/* Size — segmented */}
          <Box>
            <FieldLabel>Size</FieldLabel>
            <Box
              sx={{
                display: "flex",
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                overflow: "hidden",
                bgcolor: "background.paper",
              }}
            >
              {DRINK_SIZES.map((s, i) => {
                const selected = size === s.id;
                const price = formatCurrency(unitPriceWithSize(drink.price, s.id));
                return (
                  <Box
                    key={s.id}
                    component="button"
                    type="button"
                    onClick={() => setSize(s.id)}
                    sx={{
                      flex: 1,
                      border: 0,
                      borderRight: i < DRINK_SIZES.length - 1 ? 1 : 0,
                      borderColor: "divider",
                      py: 1.25,
                      px: 0.5,
                      cursor: "pointer",
                      bgcolor: selected ? (t) => alpha(t.palette.primary.main, 0.1) : "transparent",
                      transition: "background-color 0.15s",
                    }}
                  >
                    <Typography
                      variant="caption"
                      display="block"
                      fontWeight={selected ? 700 : 500}
                      color={selected ? "primary.main" : "text.primary"}
                    >
                      {s.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem" }}>
                      {price}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Sugar — compact chips */}
          <Box>
            <FieldLabel>Sugar</FieldLabel>
            <Stack direction="row" flexWrap="wrap" gap={0.75}>
              {SUGAR_LEVELS.map((s) => {
                const selected = sugar === s.id;
                return (
                  <Box
                    key={s.id}
                    component="button"
                    type="button"
                    onClick={() => setSugar(s.id)}
                    sx={{
                      border: 1,
                      borderColor: selected ? "primary.main" : "divider",
                      borderRadius: 10,
                      px: 1.5,
                      py: 0.625,
                      cursor: "pointer",
                      bgcolor: selected ? (t) => alpha(t.palette.primary.main, 0.08) : "transparent",
                      fontSize: "0.8125rem",
                      fontWeight: selected ? 600 : 400,
                      color: selected ? "primary.main" : "text.secondary",
                      fontFamily: "inherit",
                      transition: "all 0.15s",
                    }}
                  >
                    {s.label}
                  </Box>
                );
              })}
            </Stack>
          </Box>

          {/* Quantity — stepper */}
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="body2" fontWeight={600}>
              Quantity
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                bgcolor: "background.paper",
              }}
            >
              <IconButton
                size="small"
                disabled={qty <= 1}
                onClick={() => setQty((n) => Math.max(1, n - 1))}
                aria-label="Decrease quantity"
              >
                <RemoveIcon fontSize="small" />
              </IconButton>
              <Typography variant="body2" fontWeight={600} sx={{ minWidth: 28, textAlign: "center" }}>
                {qty}
              </Typography>
              <IconButton
                size="small"
                disabled={qty >= MAX_QTY}
                onClick={() => setQty((n) => Math.min(MAX_QTY, n + 1))}
                aria-label="Increase quantity"
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Stack>

          {/* Total + CTA */}
          <Box
            sx={{
              mt: 0.5,
              p: 2,
              borderRadius: 2,
              bgcolor: "grey.50",
              border: 1,
              borderColor: "divider",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                {formatCurrency(unitPrice)} each
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {formatCurrency(lineTotal)}
              </Typography>
            </Stack>
            <Button
              fullWidth
              variant="contained"
              disableElevation
              size="large"
              onClick={() => {
                onConfirm(drink, { size, sugar, quantity: qty });
                onClose();
              }}
              sx={{ py: 1.25, fontWeight: 600, borderRadius: 2, textTransform: "none" }}
            >
              Add to cart
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
