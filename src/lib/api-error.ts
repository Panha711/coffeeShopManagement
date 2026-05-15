import { Prisma } from "@prisma/client";

export type AuthErrorBody = { error: string; status: number };

export function formatAuthApiError(error: unknown): AuthErrorBody {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return { error: "An account with that email already exists.", status: 409 };
    }
    if (error.code === "P1001" || error.code === "P1000") {
      return {
        error:
          "Cannot reach the database. Run `npm run setup` in the project folder, then restart `npm run dev`.",
        status: 503,
      };
    }
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    const msg = error.message;
    if (msg.includes("DATABASE_URL") || msg.includes("Environment variable not found")) {
      return {
        error:
          "Database is not configured. Copy `.env.example` to `.env`, run `npm run setup`, then restart `npm run dev`.",
        status: 503,
      };
    }
    if (msg.includes("Authentication failed") || msg.includes("postgres")) {
      return {
        error:
          "Still using PostgreSQL settings. Ensure `.env` has DATABASE_URL=\"file:./dev.db\", run `npm run setup`, stop the dev server (Ctrl+C), then `npm run dev` again.",
        status: 503,
      };
    }
    return {
      error: "Database failed to start. Run `npm run setup`, then restart `npm run dev`.",
      status: 503,
    };
  }

  if (error instanceof Error) {
    const m = error.message;
    if (m.includes("DATABASE_URL") || m.includes("Environment variable not found")) {
      return {
        error:
          "Database is not configured. Copy `.env.example` to `.env`, run `npm run setup`, then restart `npm run dev`.",
        status: 503,
      };
    }
    if (m.includes("JWT_SECRET")) {
      return {
        error: "Set JWT_SECRET in `.env` (at least 16 characters) and restart `npm run dev`.",
        status: 503,
      };
    }
    if (m.includes("Authentication failed") || m.includes("postgres")) {
      return {
        error:
          "PostgreSQL is not used anymore. Use DATABASE_URL=\"file:./dev.db\" in `.env`, run `npm run setup`, restart `npm run dev`.",
        status: 503,
      };
    }
    if (
      m.includes("Can't reach database server") ||
      m.includes("ECONNREFUSED") ||
      m.includes("P1001")
    ) {
      return {
        error: "Cannot reach the database. Run `npm run setup`, then restart `npm run dev`.",
        status: 503,
      };
    }
  }

  return {
    error: "Something went wrong. Run `npm run setup`, restart `npm run dev`, and try again.",
    status: 500,
  };
}

/** Order/checkout API errors */
export function formatOrderApiError(error: unknown): AuthErrorBody {
  if (error instanceof Prisma.PrismaClientValidationError) {
    const m = error.message;
    if (m.includes("Unknown argument `size`") || m.includes("Unknown argument `sugar`")) {
      return {
        error:
          "App needs a fresh database client. Stop `npm run dev` (Ctrl+C), run `npm run setup`, then `npm run dev` again.",
        status: 503,
      };
    }
  }

  if (error instanceof Error) {
    const m = error.message;
    if (m.includes("Unknown argument `size`") || m.includes("Unknown argument `sugar`")) {
      return {
        error:
          "App needs a fresh database client. Stop `npm run dev` (Ctrl+C), run `npm run setup`, then `npm run dev` again.",
        status: 503,
      };
    }
  }

  return formatAuthApiError(error);
}
