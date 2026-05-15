"use client";

import { useMemo } from "react";
import {
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { getSizeLabel, getSugarLabel } from "@/lib/pos-options";
import { selectCartTotal, usePosCartStore } from "@/store/posCartStore";
import { formatCurrency } from "@/utils/format";

type Props = {
  /** Sidebar (compact) vs cart page (roomier) */
  variant?: "sidebar" | "page";
};

export default function PosCartPanel({ variant = "sidebar" }: Props) {
  const isPage = variant === "page";
  const cart = usePosCartStore((s) => s.cart);
  const lines = useMemo(() => Object.values(cart), [cart]);
  const total = useMemo(() => selectCartTotal(lines), [lines]);
  const submitting = usePosCartStore((s) => s.submitting);
  const setQty = usePosCartStore((s) => s.setQty);
  const submitOrder = usePosCartStore((s) => s.submitOrder);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: isPage ? "auto" : "100%",
        minHeight: 0,
      }}
    >
      {!isPage && (
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1 }}>
          <ShoppingCartOutlinedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
          <Typography variant="subtitle2" fontWeight={600}>
            Cart{lines.length > 0 ? ` (${lines.length})` : ""}
          </Typography>
        </Stack>
      )}

      <Box sx={{ flex: isPage ? undefined : 1, minHeight: 0, overflowY: isPage ? undefined : "auto", pr: 0.25 }}>
        {lines.length === 0 ? (
          <Typography
            variant={isPage ? "body2" : "caption"}
            color="text.secondary"
            sx={{ lineHeight: 1.5 }}
          >
            Empty — go to{" "}
            <Typography component="span" variant="inherit" fontWeight={600} color="primary.main">
              New order
            </Typography>{" "}
            and tap + on a drink
          </Typography>
        ) : (
          <Stack spacing={isPage ? 2 : 1}>
            {lines.map((line) => (
              <Box
                key={line.key}
                sx={{
                  py: isPage ? 1 : 0.75,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant={isPage ? "body2" : "caption"}
                  fontWeight={600}
                  display="block"
                >
                  {line.drink.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {getSizeLabel(line.size)} · {getSugarLabel(line.sugar)}
                </Typography>
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.75 }}>
                  <IconButton
                    size="small"
                    onClick={() => setQty(line.key, line.quantity - 1)}
                  >
                    <RemoveIcon sx={{ fontSize: isPage ? 18 : 14 }} />
                  </IconButton>
                  <Typography
                    variant={isPage ? "body2" : "caption"}
                    fontWeight={600}
                    sx={{ minWidth: 20, textAlign: "center" }}
                  >
                    {line.quantity}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setQty(line.key, line.quantity + 1)}
                  >
                    <AddIcon sx={{ fontSize: isPage ? 18 : 14 }} />
                  </IconButton>
                  <Box sx={{ flex: 1 }} />
                  <Typography variant={isPage ? "body2" : "caption"} fontWeight={600}>
                    {formatCurrency(line.unitPrice * line.quantity)}
                  </Typography>
                  <IconButton size="small" onClick={() => setQty(line.key, 0)}>
                    <DeleteOutlineIcon sx={{ fontSize: isPage ? 18 : 14 }} />
                  </IconButton>
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      {lines.length > 0 && (
        <Box sx={{ pt: 2, flexShrink: 0 }}>
          <Divider sx={{ mb: 1.5 }} />
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
            <Typography variant="body2" fontWeight={600}>
              Total
            </Typography>
            <Typography variant={isPage ? "h6" : "body2"} fontWeight={700}>
              {formatCurrency(total)}
            </Typography>
          </Stack>
          <Button
            variant="contained"
            fullWidth
            size={isPage ? "large" : "small"}
            disableElevation
            disabled={submitting}
            onClick={() => void submitOrder()}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
          >
            {submitting ? "Processing…" : "Complete order"}
          </Button>
        </Box>
      )}
    </Box>
  );
}
