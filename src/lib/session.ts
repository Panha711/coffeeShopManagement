import { NextResponse } from "next/server";
import type { Admin } from "@prisma/client";
import {
  SESSION_COOKIE,
  SESSION_DEFAULT_MAX_AGE,
  SESSION_REMEMBER_MAX_AGE,
  SESSION_SHORT_JWT_EXPIRES,
} from "@/lib/constants";
import { signSessionToken } from "@/lib/auth";
import { toAdminPublic } from "@/lib/serialize";

type AuthSessionOptions = {
  remember?: boolean;
};

function sessionDuration(options?: AuthSessionOptions): {
  maxAge?: number;
  expiresIn: string;
} {
  if (options?.remember === true) {
    return { maxAge: SESSION_REMEMBER_MAX_AGE, expiresIn: "30d" };
  }
  if (options?.remember === false) {
    return { expiresIn: SESSION_SHORT_JWT_EXPIRES };
  }
  return { maxAge: SESSION_DEFAULT_MAX_AGE, expiresIn: "7d" };
}

export async function authSuccessResponse(
  admin: Admin,
  status = 200,
  options?: AuthSessionOptions,
): Promise<NextResponse> {
  const { maxAge, expiresIn } = sessionDuration(options);
  const token = await signSessionToken(admin.id, expiresIn);
  const res = NextResponse.json(toAdminPublic(admin), { status });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(maxAge !== undefined ? { maxAge } : {}),
  });
  return res;
}
