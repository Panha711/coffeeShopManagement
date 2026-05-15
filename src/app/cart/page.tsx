"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Alert, Button, Card, CardContent, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PageHeader from "@/components/PageHeader";
import PosCartPanel from "@/components/PosCartPanel";
import { selectCartTotal, usePosCartStore } from "@/store/posCartStore";
import { formatCurrency } from "@/utils/format";

export default function CartPage() {
  const cart = usePosCartStore((s) => s.cart);
  const lines = useMemo(() => Object.values(cart), [cart]);
  const total = useMemo(() => selectCartTotal(lines), [lines]);
  const error = usePosCartStore((s) => s.error);
  const success = usePosCartStore((s) => s.success);
  const clearMessages = usePosCartStore((s) => s.clearMessages);

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Cart"
        subtitle={lines.length > 0 ? `${lines.length} item(s) ready to checkout` : "Your cart is empty"}
        action={
          <Button
            component={Link}
            href="/pos"
            variant="outlined"
            size="small"
            startIcon={<AddIcon />}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Add drinks
          </Button>
        }
      />

      {error && (
        <Alert severity="error" onClose={clearMessages}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={clearMessages}>
          {success}
        </Alert>
      )}

      <Card sx={{ maxWidth: 480 }}>
        <CardContent sx={{ p: 2.5 }}>
          <PosCartPanel variant="page" />
        </CardContent>
      </Card>

      {lines.length > 0 && (
        <Button
          component={Link}
          href="/pos"
          variant="text"
          color="inherit"
          sx={{ alignSelf: "flex-start", textTransform: "none" }}
        >
          Continue shopping · {formatCurrency(total)} total
        </Button>
      )}
    </Stack>
  );
}
