"use client";

import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";

type Props = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
};

export default function PageHeader({ title, subtitle, action }: Props) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.5}
      alignItems={{ sm: "center" }}
      justifyContent="space-between"
      sx={{ mb: 0.5 }}
    >
      <Box>
        <Typography variant="h4" component="h1" sx={{ mb: subtitle ? 0.25 : 0 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  );
}
