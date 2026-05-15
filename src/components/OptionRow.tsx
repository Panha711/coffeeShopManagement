"use client";

import { Box, Button, Stack, Typography } from "@mui/material";

type Option = { id: string; label: string; hint?: string };

type Variant = "size" | "pill" | "circle";

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly Option[];
  onChange: (value: T) => void;
  variant?: Variant;
};

const selectedSx = {
  bgcolor: "primary.main",
  color: "primary.contrastText",
  borderColor: "primary.main",
  "&:hover": { bgcolor: "primary.dark", borderColor: "primary.dark" },
};

const idleSx = {
  bgcolor: "background.paper",
  color: "text.primary",
  borderColor: "divider",
  "&:hover": { bgcolor: "grey.50", borderColor: "primary.light" },
};

export default function OptionRow<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "pill",
}: Props<T>) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          mb: 1.25,
          display: "block",
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          fontSize: "0.6875rem",
        }}
      >
        {label}
      </Typography>

      <Stack
        direction="row"
        flexWrap="wrap"
        gap={variant === "size" ? 1 : 0.75}
        sx={variant === "size" ? { width: "100%" } : undefined}
      >
        {options.map((opt) => {
          const selected = value === opt.id;

          if (variant === "size") {
            return (
              <Button
                key={opt.id}
                variant="outlined"
                onClick={() => onChange(opt.id as T)}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  py: 1.5,
                  px: 1,
                  borderRadius: 2.5,
                  flexDirection: "column",
                  alignItems: "center",
                  textTransform: "none",
                  ...(selected ? selectedSx : idleSx),
                }}
              >
                <Typography variant="body2" fontWeight={600} lineHeight={1.2}>
                  {opt.label}
                </Typography>
                {opt.hint && (
                  <Typography
                    variant="caption"
                    sx={{ mt: 0.25, opacity: selected ? 0.9 : 0.7, fontWeight: 500 }}
                  >
                    {opt.hint}
                  </Typography>
                )}
              </Button>
            );
          }

          if (variant === "circle") {
            return (
              <Button
                key={opt.id}
                variant="outlined"
                onClick={() => onChange(opt.id as T)}
                sx={{
                  minWidth: 40,
                  width: 40,
                  height: 40,
                  p: 0,
                  borderRadius: "50%",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  ...(selected ? selectedSx : idleSx),
                }}
              >
                {opt.label}
              </Button>
            );
          }

          return (
            <Button
              key={opt.id}
              size="small"
              variant="outlined"
              onClick={() => onChange(opt.id as T)}
              sx={{
                borderRadius: 10,
                px: 2,
                py: 0.75,
                textTransform: "none",
                fontWeight: 500,
                ...(selected ? selectedSx : idleSx),
              }}
            >
              {opt.label}
            </Button>
          );
        })}
      </Stack>
    </Box>
  );
}
