"use client";

import { Card, CardContent, Skeleton, Stack } from "@mui/material";

const CARDS = 3;

export default function OrderListSkeleton() {
  return (
    <Stack spacing={2}>
      {Array.from({ length: CARDS }, (_, i) => (
        <Card key={i}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
              <Stack spacing={0.75}>
                <Skeleton width={120} height={24} />
                <Skeleton width={160} height={20} />
              </Stack>
              <Skeleton width={64} height={24} />
            </Stack>
            <Skeleton variant="rounded" height={80} />
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
