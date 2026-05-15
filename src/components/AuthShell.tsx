"use client";

import { Box, Card, CardContent, Container, Stack, Typography } from "@mui/material";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export default function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Container maxWidth="xs">
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
              <LocalCafeIcon color="primary" />
              <Typography variant="subtitle1" fontWeight={600}>
                Roast &amp; POS
              </Typography>
            </Stack>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {subtitle}
              </Typography>
            )}
            {!subtitle && <Box sx={{ mb: 1 }} />}
            {children}
            {footer}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
