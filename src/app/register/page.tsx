"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AuthShell from "@/components/AuthShell";
import PasswordField from "@/components/PasswordField";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";

type Form = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function RegisterPage() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const admin = useAuthStore((s) => s.admin);
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Form>({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (hydrated && admin) window.location.replace("/dashboard");
  }, [hydrated, admin]);

  const password = watch("password");

  const passwordHelper =
    errors.password?.message ??
    (passwordFocused || password.length > 0
      ? password.length < 8
        ? "Minimum 8 characters"
        : undefined
      : undefined);

  async function onSubmit(values: Form) {
    setError(null);
    setLoading(true);
    try {
      const me = await authService.register({
        email: values.email,
        password: values.password,
        name: values.name || undefined,
      });
      setAdmin(me);
      window.location.assign("/dashboard");
    } catch (e: unknown) {
      const data = (e as { response?: { data?: { error?: string } } })?.response
        ?.data;
      setError(
        typeof data?.error === "string"
          ? data.error
          : "Could not create account. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <AuthShell
      title="Create account"
      subtitle="Set up your admin login"
      footer={
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Already have an account?{" "}
          <MuiLink component={Link} href="/login" fontWeight={600}>
            Sign in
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
            label="Your name"
            fullWidth
            autoComplete="name"
            placeholder="Optional"
            {...register("name")}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            error={!!errors.email}
            helperText={errors.email?.message}
            {...register("email", {
              required: "Enter your email",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email",
              },
            })}
          />
          <PasswordField
            label="Password"
            fullWidth
            autoComplete="new-password"
            error={!!errors.password}
            helperText={passwordHelper}
            onFocus={() => setPasswordFocused(true)}
            {...register("password", {
              required: "Choose a password",
              minLength: { value: 8, message: "Minimum 8 characters" },
              onBlur: () => setPasswordFocused(false),
            })}
          />
          <PasswordField
            label="Confirm password"
            fullWidth
            autoComplete="new-password"
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Confirm your password",
              validate: (v) => v === password || "Passwords do not match",
            })}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{ mt: 0.5 }}
          >
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
