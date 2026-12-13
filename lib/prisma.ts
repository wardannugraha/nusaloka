import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = global as unknown as { prisma: PrismaClient | undefined };

function createPrismaClient(): PrismaClient {
  const rawUrl = process.env.DATABASE_URL || "";
  const isNeon = rawUrl.includes("neon.tech");

  const pool = new Pool({
    connectionString:
      rawUrl || "postgresql://placeholder:placeholder@localhost:5432/nusaloka",
    ssl: isNeon ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 25000,
    idleTimeoutMillis: 30000,
    max: 10,
  });

  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
