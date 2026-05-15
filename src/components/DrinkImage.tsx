"use client";

import { useState } from "react";
import Image from "next/image";
import { Box, Typography, alpha } from "@mui/material";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import { resolveDrinkImageUrl } from "@/lib/drink-images";

type Props = {
  src?: string | null;
  alt: string;
  height?: number;
  name?: string;
  rounded?: boolean;
};

function Placeholder({ height, name, rounded }: { height: number; name?: string; rounded: boolean }) {
  return (
    <Box
      sx={{
        width: "100%",
        height,
        borderRadius: rounded ? 2 : 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
        background: "linear-gradient(135deg, #0D5C56 0%, #2DD4BF 100%)",
        color: "common.white",
        px: 2,
        textAlign: "center",
      }}
    >
      <LocalCafeIcon sx={{ fontSize: height > 80 ? 40 : 28, opacity: 0.9 }} />
      {name && height > 60 && (
        <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
          {name}
        </Typography>
      )}
    </Box>
  );
}

export default function DrinkImage({ src, alt, height = 140, name, rounded = false }: Props) {
  const [failed, setFailed] = useState(false);
  const radius = rounded ? 2 : 0;
  const url = resolveDrinkImageUrl(name ?? alt, src);

  if (!url || failed) {
    return <Placeholder height={height} name={name ?? alt} rounded={rounded} />;
  }

  const isLocal = url.startsWith("/");

  if (isLocal) {
    return (
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height,
          overflow: "hidden",
          borderRadius: radius,
          bgcolor: alpha("#1C1917", 0.06),
        }}
      >
        <Image
          src={url}
          alt={alt}
          fill
          style={{ objectFit: "cover" }}
          sizes="(max-width: 768px) 100vw, 320px"
          onError={() => setFailed(true)}
        />
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={url}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      sx={{
        width: "100%",
        height,
        objectFit: "cover",
        display: "block",
        borderRadius: radius,
        bgcolor: alpha("#1C1917", 0.06),
      }}
    />
  );
}
