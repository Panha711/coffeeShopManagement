"use client";

import { useEffect, useState } from "react";
import Grid from "@mui/material/Grid";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Skeleton,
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
import BarChartIcon from "@mui/icons-material/BarChart";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import EmptyState from "@/components/EmptyState";
import { reportService } from "@/services/report.service";
import type { ReportPeriod, ReportResponse } from "@/types";
import { formatCurrency } from "@/utils/format";

const periods: { value: ReportPeriod; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>("today");
  const [data, setData] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await reportService.get(period);
        if (!cancelled) setData(res);
      } catch {
        if (!cancelled) setError("Could not load sales data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [period]);

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Sales" />

      <Tabs
        value={period}
        onChange={(_, v) => setPeriod(v as ReportPeriod)}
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

      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={6}>
          <StatCard
            label="Revenue"
            value={loading ? null : data ? formatCurrency(data.totalRevenue) : "—"}
            icon={<BarChartIcon />}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <StatCard
            label="Orders"
            value={loading ? null : data ? String(data.totalOrders) : "—"}
            icon={<BarChartIcon />}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Sales by day
              </Typography>
              {loading ? (
                <Skeleton height={200} />
              ) : !data?.salesByDay.length ? (
                <EmptyState
                  title="No sales"
                  description="No orders in this time period yet."
                />
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell align="right">Orders</TableCell>
                        <TableCell align="right">Revenue</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.salesByDay.map((row) => (
                        <TableRow key={row.date}>
                          <TableCell>{row.date}</TableCell>
                          <TableCell align="right">{row.orders}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {formatCurrency(row.revenue)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Best sellers
              </Typography>
              {loading ? (
                <Skeleton height={200} />
              ) : !data?.bestSellers.length ? (
                <EmptyState
                  title="No data"
                  description="Sell some drinks to see rankings here."
                />
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Drink</TableCell>
                        <TableCell align="right">Sold</TableCell>
                        <TableCell align="right">Revenue</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.bestSellers.map((row, i) => (
                        <TableRow key={row.drinkId}>
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <Typography
                                component="span"
                                sx={{
                                  width: 24,
                                  height: 24,
                                  borderRadius: "50%",
                                  bgcolor: i === 0 ? "secondary.main" : "action.hover",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                }}
                              >
                                {i + 1}
                              </Typography>
                              {row.name}
                            </Box>
                          </TableCell>
                          <TableCell align="right">{row.unitsSold}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {formatCurrency(row.revenue)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
