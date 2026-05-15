"use client";

import { createTheme, alpha } from "@mui/material/styles";

const ink = "#0F172A";
const border = alpha(ink, 0.08);

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0F766E",
      dark: "#0D5C56",
      light: "#2DD4BF",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#B45309",
      dark: "#92400E",
      light: "#F59E0B",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#F0FDFA",
      paper: "#FFFFFF",
    },
    text: {
      primary: ink,
      secondary: "#64748B",
    },
    divider: border,
    success: { main: "#16A34A" },
    error: { main: "#DC2626" },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'var(--font-sans), system-ui, sans-serif',
    h4: { fontSize: "1.35rem", fontWeight: 600, letterSpacing: "-0.02em" },
    h5: { fontSize: "1.15rem", fontWeight: 600 },
    h6: { fontSize: "1rem", fontWeight: 600 },
    body2: { fontSize: "0.875rem" },
    button: { textTransform: "none", fontWeight: 500 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { WebkitFontSmoothing: "antialiased" } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, boxShadow: "none" },
        contained: { "&:hover": { boxShadow: "none" } },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 10,
          border: `1px solid ${border}`,
          boxShadow: "none",
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 12, border: `1px solid ${border}` },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined", size: "small" },
      styleOverrides: {
        root: { "& .MuiOutlinedInput-root": { borderRadius: 8 } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500, height: 26 },
        outlined: { borderColor: border },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: border, py: 1.25 },
        head: { fontWeight: 600, color: "#64748B", bgcolor: "#F8FAFC" },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 8 } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0 },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
          "&.Mui-selected": { color: "primary.main", fontWeight: 600 },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: "#0F766E", height: 2 },
      },
    },
  },
});
