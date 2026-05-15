import { PrismaClient } from "@prisma/client";
import { ensureServerEnv, requireDatabaseUrl } from "@/lib/env";

ensureServerEnv();

type GlobalPrisma = {
  prisma?: PrismaClient;
  databaseUrl?: string;
};

const globalForPrisma = globalThis as unknown as GlobalPrisma;

function createPrismaClient(databaseUrl: string): PrismaClient {
  return new PrismaClient({
    datasourceUrl: databaseUrl,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getPrismaClient(): PrismaClient {
  const databaseUrl = requireDatabaseUrl();

  if (globalForPrisma.prisma && globalForPrisma.databaseUrl === databaseUrl) {
    return globalForPrisma.prisma;
  }

  if (globalForPrisma.prisma) {
    void globalForPrisma.prisma.$disconnect();
  }

  const client = createPrismaClient(databaseUrl);
  globalForPrisma.prisma = client;
  globalForPrisma.databaseUrl = databaseUrl;
  return client;
}

export const prisma = getPrismaClient();
