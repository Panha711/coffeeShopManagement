import { config } from "dotenv";
import { resolve } from "path";

let loaded = false;

/** Load .env from the project root (Next.js sometimes omits vars in API bundles). */
export function ensureServerEnv(): void {
  if (loaded) return;
  const root = process.cwd();
  config({ path: resolve(root, ".env.local") });
  config({ path: resolve(root, ".env") });
  loaded = true;
}

/** SQLite paths in .env are relative to prisma/; resolve to an absolute file: URL for Next.js. */
export function normalizeDatabaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("file:")) return trimmed;

  const pathPart = trimmed.slice("file:".length);
  if (pathPart.startsWith("/") || /^[A-Za-z]:[/\\]/.test(pathPart)) {
    return trimmed;
  }

  const relative = pathPart.replace(/^\.\//, "");
  const absolute =
    relative === "dev.db"
      ? resolve(process.cwd(), "prisma", "dev.db")
      : resolve(process.cwd(), relative);

  return `file:${absolute}`;
}

export function getDatabaseUrl(): string | undefined {
  ensureServerEnv();
  const raw = process.env.DATABASE_URL?.trim();
  return raw ? normalizeDatabaseUrl(raw) : undefined;
}

export function getJwtSecret(): string | undefined {
  ensureServerEnv();
  return process.env.JWT_SECRET?.trim() || undefined;
}

export function requireDatabaseUrl(): string {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Copy .env.example to .env, then restart `npm run dev` and run `npm run setup`.",
    );
  }
  return url;
}

export function requireJwtSecret(): string {
  const secret = getJwtSecret();
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET must be set in .env and be at least 16 characters. Then restart `npm run dev`.",
    );
  }
  return secret;
}
