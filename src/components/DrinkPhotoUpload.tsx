"use client";

import { useRef, useState } from "react";
import { Box } from "@mui/material";
import DrinkImage from "./DrinkImage";
import DrinkPhotoOverlay from "./DrinkPhotoOverlay";
import { drinkService } from "@/services/drink.service";
import { uploadService } from "@/services/upload.service";
import type { Drink } from "@/types";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

type Props = {
  drink: Drink;
  height?: number;
  rounded?: boolean;
  onUpdated: (drink: Drink) => void;
};

/** Tap image → pick/take photo → auto upload & save to drink */
export default function DrinkPhotoUpload({ drink, height = 100, rounded = false, onUpdated }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | null) {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const url = await uploadService.drinkImage(file);
      const updated = await drinkService.update(drink.id, { imageUrl: url });
      onUpdated(updated);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Box
      component="label"
      sx={{
        position: "relative",
        display: "block",
        cursor: uploading ? "wait" : "pointer",
        "&:hover .photo-overlay": { opacity: 1 },
      }}
      onClick={(e) => e.stopPropagation()}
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
        key={`${drink.id}-${drink.imageUrl ?? ""}`}
        src={drink.imageUrl}
        alt={drink.name}
        height={height}
        name={drink.name}
        rounded={rounded}
      />

      <DrinkPhotoOverlay
        height={height}
        uploading={uploading}
        hasPhoto={Boolean(drink.imageUrl)}
        visible={uploading || !drink.imageUrl}
      />
    </Box>
  );
}
