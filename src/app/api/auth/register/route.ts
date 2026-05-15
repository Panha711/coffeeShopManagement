import { NextResponse } from "next/server";
import { formatAuthApiError } from "@/lib/api-error";
import { hashPassword } from "@/lib/auth";
import { ensureServerEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { authSuccessResponse } from "@/lib/session";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  ensureServerEnv();

  let body: { email?: string; password?: string; name?: string };
  try {
    body = (await req.json()) as { email?: string; password?: string; name?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const name = body.name?.trim() || null;

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  try {
    const passwordHash = await hashPassword(password);
    const admin = await prisma.admin.create({
      data: { email, password: passwordHash, name },
    });
    return await authSuccessResponse(admin, 201);
  } catch (error) {
    console.error("[api/auth/register]", error);
    const { error: message, status } = formatAuthApiError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
