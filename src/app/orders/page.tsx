"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import OrderListSkeleton from "@/components/OrderListSkeleton";
import { orderService } from "@/services/order.service";
import type { OrderListPeriod, OrderSummary } from "@/types";
import { formatCurrency, formatDateTime } from "@/utils/format";

const periods: { value: OrderListPeriod; label: string }[] = [
  { value: "all", label: "All" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
];

export default function OrdersPage() {
  const [period, setPeriod] = useState<OrderListPeriod>("all");
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await orderService.list({ period });
        if (!cancelled) setOrders(data);
      } catch {
        if (!cancelled) setError("Could not load orders.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [period]);

  const emptyDescription =
    period === "all"
      ? "Completed orders from the POS will show up here."
      : "No orders in this time period.";

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Orders" />

      <Tabs
        value={period}
        onChange={(_, v) => setPeriod(v as OrderListPeriod)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ minHeight: 40, borderBottom: 1, borderColor: "divider" }}
      >
        {periods.map((p) => (
          <Tab key={p.value} label={p.label} value={p.value} />
        ))}
      </Tabs>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <OrderListSkeleton />
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ReceiptLongIcon />}
            title="No orders yet"
            description={emptyDescription}
          />
        </Card>
      ) : (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  justifyContent="space-between"
                  alignItems={{ sm: "center" }}
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                      <Typography fontWeight={700}>Order</Typography>
                      <Typography variant="caption" color="text.secondary" component="span">
                        #{order.id.slice(0, 8)}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {formatDateTime(order.createdAt)}
                    </Typography>
                  </Box>
                  <Typography variant="body1" fontWeight={600} color="primary.main">
                    {formatCurrency(order.total)}
                  </Typography>
                </Stack>

                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Item</TableCell>
                        <TableCell>Size</TableCell>
                        <TableCell>Sugar</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Subtotal</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {order.items.map((it) => (
                        <TableRow key={it.id}>
                          <TableCell sx={{ fontWeight: 600 }}>{it.drinkName}</TableCell>
                          <TableCell>{it.size}</TableCell>
                          <TableCell>{it.sugar}</TableCell>
                          <TableCell align="right">{it.quantity}</TableCell>
                          <TableCell align="right">{formatCurrency(it.unitPrice)}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {formatCurrency(it.lineTotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
