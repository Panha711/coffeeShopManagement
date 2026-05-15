import { NextResponse } from "next/server";
import type { Admin } from "@prisma/client";
import { SESSION_COOKIE } from "@/lib/constants";
import { signSessionToken } from "@/lib/auth";
import { toAdminPublic } from "@/lib/serialize";

export async function authSuccessResponse(admin: Admin, status = 200): Promise<NextResponse> {
  const token = await signSessionToken(admin.id);
  const res = NextResponse.json(toAdminPublic(admin), { status });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
