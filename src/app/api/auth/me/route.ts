import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { getCurrentAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    ...admin,
    createdAt: admin.createdAt.toISOString(),
  });
}
