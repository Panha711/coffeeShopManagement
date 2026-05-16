import { NextResponse } from "next/server";
import { formatAuthApiError } from "@/lib/api-error";
import { verifyPassword } from "@/lib/auth";
import { ensureServerEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { authSuccessResponse } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  ensureServerEnv();

  let body: { email?: string; password?: string; remember?: boolean };
  try {
    body = (await req.json()) as { email?: string; password?: string; remember?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin || !(await verifyPassword(password, admin.password))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    return await authSuccessResponse(admin, 200, { remember: body.remember === true });
  } catch (error) {
    console.error("[api/auth/login]", error);
    const { error: message, status } = formatAuthApiError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
