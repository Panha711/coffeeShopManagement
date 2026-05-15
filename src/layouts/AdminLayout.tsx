"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppBar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/DashboardOutlined";
import LocalCafeIcon from "@mui/icons-material/LocalCafeOutlined";
import PointOfSaleIcon from "@mui/icons-material/PointOfSaleOutlined";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLongOutlined";
import BarChartIcon from "@mui/icons-material/BarChartOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import LogoutIcon from "@mui/icons-material/LogoutOutlined";
import { useAuthStore } from "@/store/authStore";
import { usePosCartStore } from "@/store/posCartStore";
import { authService } from "@/services/auth.service";

const nav = [
  { href: "/dashboard", label: "Overview", icon: <DashboardIcon fontSize="small" /> },
  { href: "/pos", label: "New order", icon: <PointOfSaleIcon fontSize="small" /> },
  { href: "/cart", label: "Cart", icon: <ShoppingCartOutlinedIcon fontSize="small" /> },
  { href: "/drinks", label: "Menu", icon: <LocalCafeIcon fontSize="small" /> },
  { href: "/orders", label: "Orders", icon: <ReceiptLongIcon fontSize="small" /> },
  { href: "/reports", label: "Sales", icon: <BarChartIcon fontSize="small" /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const admin = useAuthStore((s) => s.admin);
  const cartCount = usePosCartStore((s) => Object.keys(s.cart).length);
  const drawerWidth = 200;

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "background.paper" }}>
      <Toolbar sx={{ px: 2, minHeight: 56 }}>
        <Typography variant="subtitle2" fontWeight={600} color="primary.main">
          Roast &amp; POS
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ flexShrink: 0, px: 1, py: 1.5 }}>
        {nav.map((item) => {
          const selected = pathname === item.href;
          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              selected={selected}
              onClick={() => setOpen(false)}
              sx={{
                borderRadius: 1.5,
                mb: 0.25,
                py: 0.875,
                minHeight: 36,
                "&.Mui-selected": {
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  "&:hover": { bgcolor: "primary.dark" },
                  "& .MuiListItemIcon-root": { color: "inherit" },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: selected ? "inherit" : "text.secondary" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={
                  item.href === "/cart" && cartCount > 0
                    ? `${item.label} (${cartCount})`
                    : item.label
                }
                primaryTypographyProps={{ fontSize: "0.8125rem", fontWeight: selected ? 600 : 500 }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flex: 1 }} />

      <Divider />
      <Box sx={{ p: 2, flexShrink: 0 }}>
        <Typography variant="caption" color="text.secondary" noWrap display="block">
          {admin?.email ?? "…"}
        </Typography>
      </Box>
    </Box>
  );

  async function handleLogout() {
    await authService.logout();
    useAuthStore.getState().logoutLocal();
    window.location.assign("/login");
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        sx={{
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: 1,
          borderColor: "divider",
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          transition: "width 0.2s, margin 0.2s",
        }}
      >
        <Toolbar variant="dense" sx={{ minHeight: 48 }}>
          <IconButton
            edge="start"
            onClick={() => setOpen(true)}
            sx={{ display: { md: "none" }, mr: 1 }}
            aria-label="Menu"
          >
            <MenuIcon fontSize="small" />
          </IconButton>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton size="small" onClick={handleLogout} aria-label="Sign out">
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={open}
          onClose={() => setOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: 1,
              borderColor: "divider",
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: 1,
              borderColor: "divider",
              transition: "width 0.2s",
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          width: "100%",
          maxWidth: 1200,
          mt: "48px",
          transition: "max-width 0.2s",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
