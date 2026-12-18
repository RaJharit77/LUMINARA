/**
 * Client Prisma singleton (driver adapter PostgreSQL `@prisma/adapter-pg`).
 * La chaîne de connexion vient de `DATABASE_URL`.
 */
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: true,
    },
});

export const prisma = new PrismaClient({ adapter });