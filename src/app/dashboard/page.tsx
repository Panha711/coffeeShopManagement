"use client";

import { useEffect, useState } from "react";
import Grid from "@mui/material/Grid";
import { Alert, Stack } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ReceiptIcon from "@mui/icons-material/Receipt";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { dashboardService } from "@/services/dashboard.service";
import type { DashboardStats } from "@/types";
import { formatCurrency } from "@/utils/format";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await dashboardService.stats();
        if (!cancelled) setStats(data);
      } catch {
        if (!cancelled) setError("Could not load stats. Refresh the page.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    {
      label: "Sales today",
      value: loading ? null : stats ? formatCurrency(stats.todaySales) : "—",
      icon: <TrendingUpIcon />,
    },
    {
      label: "Orders today",
      value: loading ? null : stats ? String(stats.todayOrders) : "—",
      icon: <ReceiptIcon />,
    },
    {
      label: "Top drink",
      value: loading
        ? null
        : stats?.bestSellingDrink
          ? `${stats.bestSellingDrink.name} (${stats.bestSellingDrink.units})`
          : "—",
      icon: <EmojiEventsIcon />,
    },
    {
      label: "Month revenue",
      value: loading ? null : stats ? formatCurrency(stats.monthlyRevenue) : "—",
      icon: <CalendarMonthIcon />,
    },
  ];

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Overview" />
      {error && <Alert severity="error">{error}</Alert>}
      <Grid container spacing={1.5}>
        {cards.map((c) => (
          <Grid key={c.label} item xs={12} sm={6} lg={3}>
            <StatCard label={c.label} value={c.value} icon={c.icon} />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
