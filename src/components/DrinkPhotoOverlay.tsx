"use client";

import { Box, CircularProgress, Typography, alpha } from "@mui/material";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";

type Props = {
  height: number;
  visible: boolean;
  uploading: boolean;
  hasPhoto: boolean;
};

/** Camera overlay for drink image pickers — hides caption when the preview is too small */
export default function DrinkPhotoOverlay({ height, visible, uploading, hasPhoto }: Props) {
  const compact = height < 72;
  const iconSize = compact ? 20 : height < 100 ? 24 : 28;

  return (
    <Box
      className="photo-overlay"
      sx={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: compact ? 0 : 0.5,
        px: 0.5,
        boxSizing: "border-box",
        bgcolor: alpha("#0F172A", hasPhoto ? 0.45 : 0.2),
        opacity: visible ? 1 : 0,
        transition: "opacity 0.2s",
        pointerEvents: "none",
      }}
    >
      {uploading ? (
        <CircularProgress size={compact ? 22 : 28} sx={{ color: "common.white" }} />
      ) : (
        <>
          <PhotoCameraOutlinedIcon sx={{ color: "common.white", fontSize: iconSize }} />
          {!compact && (
            <Typography
              variant="caption"
              sx={{
                color: "common.white",
                fontWeight: 600,
                lineHeight: 1.2,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {hasPhoto ? "Change photo" : "Add photo"}
            </Typography>
          )}
        </>
      )}
    </Box>
  );
}
