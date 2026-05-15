"use client";

import { Box, Card, CardContent, Skeleton, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  label: string;
  value: string | null;
  icon?: ReactNode;
};

export default function StatCard({ label, value, icon }: Props) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          {icon && (
            <Box sx={{ color: "text.secondary", mt: 0.25, "& svg": { fontSize: 20 } }}>{icon}</Box>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" display="block">
              {label}
            </Typography>
            {value === null ? (
              <Skeleton variant="text" width={80} height={28} sx={{ mt: 0.5 }} />
            ) : (
              <Typography variant="h6" sx={{ mt: 0.25, fontWeight: 600 }}>
                {value}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
