import { getPrismaClient } from "../../../src/services/db/prisma.js";

export async function resetIntegrationDb(): Promise<void> {
  const prisma = getPrismaClient();
  await prisma.$transaction([
    prisma.auditEvent.deleteMany(),
    prisma.transaction.deleteMany(),
    prisma.category.deleteMany(),
    prisma.userTelegramLink.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}


