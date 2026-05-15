"use client";

import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  icon?: ReactNode;
  title: string;
  description: string;
};

export default function EmptyState({ icon, title, description }: Props) {
  return (
    <Box sx={{ py: 4, px: 2, textAlign: "center" }}>
      {icon && (
        <Box sx={{ color: "text.disabled", mb: 1, "& svg": { fontSize: 32 } }}>{icon}</Box>
      )}
      <Typography variant="body2" fontWeight={600} gutterBottom>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {description}
      </Typography>
    </Box>
  );
}
