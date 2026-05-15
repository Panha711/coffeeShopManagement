"use client";

import Grid from "@mui/material/Grid";
import { Card, Skeleton, Stack } from "@mui/material";

const CARDS = 6;

export default function PosMenuSkeleton() {
  return (
    <Grid container spacing={2} sx={{ pb: 2 }}>
      {Array.from({ length: CARDS }, (_, i) => (
        <Grid item xs={12} sm={6} lg={4} key={i}>
          <Card sx={{ p: 2, display: "flex", gap: 1.5 }}>
            <Stack spacing={1} sx={{ flex: 1 }}>
              <Skeleton width="55%" height={24} />
              <Skeleton width="35%" height={20} />
              <Skeleton width="90%" height={16} />
              <Skeleton width="75%" height={16} />
            </Stack>
            <Skeleton variant="rounded" width={88} height={88} />
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
