"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AuthShell from "@/components/AuthShell";
import PasswordField from "@/components/PasswordField";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";

type Form = { email: string; password: string };

export default function LoginPage() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const admin = useAuthStore((s) => s.admin);
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ defaultValues: { email: "", password: "" } });

  useEffect(() => {
    if (hydrated && admin) window.location.replace("/dashboard");
  }, [hydrated, admin]);

  async function onSubmit(values: Form) {
    setError(null);
    setLoading(true);
    try {
      const me = await authService.login({ ...values, remember });
      setAdmin(me);
      window.location.assign("/dashboard");
    } catch (e: unknown) {
      const data = (e as { response?: { data?: { error?: string } } })?.response?.data;
      setError(typeof data?.error === "string" ? data.error : "Wrong email or password. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Admin access for your coffee shop"
      footer={
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          New here?{" "}
          <MuiLink component={Link} href="/register" fontWeight={600}>
            Create an account
          </MuiLink>
        </Typography>
      }
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            placeholder="you@coffeeshop.com"
            error={!!errors.email}
            helperText={errors.email?.message}
            {...register("email", { required: "Enter your email" })}
          />
          <PasswordField
            label="Password"
            fullWidth
            autoComplete="current-password"
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register("password", { required: "Enter your password" })}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={remember}
                onChange={(_, checked) => setRemember(checked)}
                size="small"
              />
            }
            label="Remember me"
            sx={{ mx: 0, userSelect: "none" }}
          />
          <Button type="submit" variant="contained" fullWidth disabled={loading} sx={{ mt: 0.5 }}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
