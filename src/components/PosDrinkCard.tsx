"use client";

import { useRef, useState } from "react";
import { Box, Card, IconButton, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DrinkImage from "./DrinkImage";
import DrinkPhotoOverlay from "./DrinkPhotoOverlay";
import { drinkService } from "@/services/drink.service";
import { uploadService } from "@/services/upload.service";
import type { Drink } from "@/types";
import { formatCurrency } from "@/utils/format";

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const IMAGE_SIZE = 88;

type Props = {
  drink: Drink;
  onAdd: () => void;
  onPhotoUpdated: (drink: Drink) => void;
};

export default function PosDrinkCard({ drink, onAdd, onPhotoUpdated }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | null) {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const url = await uploadService.drinkImage(file);
      const updated = await drinkService.update(drink.id, { imageUrl: url });
      onPhotoUpdated(updated);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const description =
    drink.description?.trim() ||
    `Fresh ${drink.name} — tap + to customize size and sugar.`;

  return (
    <Card
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 2,
        pr: 1.75,
        mb: 1.5,
        overflow: "visible",
        transition: "box-shadow 0.15s",
        "&:hover": { boxShadow: "0 2px 12px rgba(15, 23, 42, 0.08)" },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, pr: 4 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.3, mb: 0.5 }}>
          {drink.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          from {formatCurrency(drink.price)}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 0.75,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            lineHeight: 1.45,
            fontSize: "0.8125rem",
          }}
        >
          {description}
        </Typography>
      </Box>

      <Box
        component="label"
        onClick={(e) => e.stopPropagation()}
        sx={{
          position: "relative",
          width: IMAGE_SIZE,
          height: IMAGE_SIZE,
          flexShrink: 0,
          borderRadius: 2,
          overflow: "hidden",
          cursor: uploading ? "wait" : "pointer",
          bgcolor: "grey.100",
          "&:hover .photo-overlay": { opacity: 1 },
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          capture="environment"
          hidden
          disabled={uploading}
          onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
        />
        <DrinkImage
          key={`${drink.id}-${drink.imageUrl ?? ""}`}
          src={drink.imageUrl}
          alt={drink.name}
          height={IMAGE_SIZE}
          name={drink.name}
          rounded
        />
        <DrinkPhotoOverlay
          height={IMAGE_SIZE}
          uploading={uploading}
          hasPhoto={Boolean(drink.imageUrl)}
          visible={uploading || !drink.imageUrl}
        />
      </Box>

      <IconButton
        aria-label={`Add ${drink.name}`}
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        sx={{
          position: "absolute",
          right: 12,
          bottom: -14,
          width: 40,
          height: 40,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "divider",
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.12)",
          "&:hover": { bgcolor: "grey.50" },
        }}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Card>
  );
}
