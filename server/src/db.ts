import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Test DB connection on startup (non-blocking)
prisma.$connect()
    .then(() => console.log("✅ Database connected"))
    .catch((err) => console.warn("⚠️  Database unreachable — running in offline mode:", err.message));

export default prisma;
