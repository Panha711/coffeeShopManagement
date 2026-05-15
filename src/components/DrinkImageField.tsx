"use client";

import { useRef, useState } from "react";
import { Alert, Box, Stack, TextField, Typography } from "@mui/material";
import DrinkImage from "./DrinkImage";
import DrinkPhotoOverlay from "./DrinkPhotoOverlay";
import { drinkService } from "@/services/drink.service";
import { uploadService } from "@/services/upload.service";
import type { Drink } from "@/types";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

type Props = {
  value: string;
  onChange: (url: string) => void;
  drinkName?: string;
  drinkId?: string;
  onAutoSaved?: (drink: Drink) => void;
  /** Compact square layout for edit dialog */
  compact?: boolean;
};

export default function DrinkImageField({
  value,
  onChange,
  drinkName,
  drinkId,
  onAutoSaved,
  compact = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasPhoto = Boolean(value?.trim());
  const previewHeight = compact ? 120 : 160;

  async function handleFile(file: File | null) {
    if (!file || uploading) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadService.drinkImage(file);
      onChange(url);
      if (drinkId) {
        const updated = await drinkService.update(drinkId, { imageUrl: url });
        onAutoSaved?.(updated);
      }
    } catch (e: unknown) {
      const msg =
        typeof e === "object" && e !== null && "response" in e
          ? (e as { response?: { data?: { error?: string } } }).response?.data?.error
          : null;
      setError(msg ?? "Upload failed. Try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Stack spacing={compact ? 1.25 : 1.5}>
      {!compact && (
        <Typography variant="subtitle2" fontWeight={600}>
          Drink photo
        </Typography>
      )}

      <Box
        component="label"
        sx={{
          position: "relative",
          display: "block",
          width: compact ? "100%" : "100%",
          maxWidth: compact ? 160 : "none",
          mx: compact ? "auto" : 0,
          borderRadius: 2.5,
          overflow: "hidden",
          cursor: uploading ? "wait" : "pointer",
          border: 1,
          borderColor: "divider",
          bgcolor: "grey.50",
          "&:hover .photo-overlay": { opacity: 1 },
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          capture="environment"
          hidden
          disabled={uploading}
          onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
        />

        <DrinkImage
          key={value}
          src={value || null}
          alt={drinkName || "Drink preview"}
          height={previewHeight}
          name={drinkName || "Drink"}
          rounded
        />

        <DrinkPhotoOverlay
          height={previewHeight}
          uploading={uploading}
          hasPhoto={hasPhoto}
          visible={uploading || !hasPhoto}
        />
      </Box>

      {compact && (
        <Typography variant="caption" color="text.secondary" textAlign="center" display="block">
          Auto-saves when you pick a file
        </Typography>
      )}

      <TextField
        label={compact ? "Image URL" : "Or paste image link"}
        placeholder="/uploads/drinks/… or https://…"
        fullWidth
        size="small"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        helperText={compact ? "JPG, PNG, WebP · 5 MB max" : "JPG, PNG, WebP, GIF · max 5 MB"}
        sx={{
          "& .MuiOutlinedInput-root": { bgcolor: "background.paper" },
        }}
      />

      {error && <Alert severity="error" sx={{ py: 0 }}>{error}</Alert>}
    </Stack>
  );
}
