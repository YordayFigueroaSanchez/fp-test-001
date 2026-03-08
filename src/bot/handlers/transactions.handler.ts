import type { Context } from "grammy";
import { getPrismaClient } from "../../services/db/prisma.js";
import { AuditService } from "../../services/audit/audit.service";
import { TransactionRepository } from "../../services/transactions/transaction.repository";
import { TransactionService } from "../../services/transactions/transaction.service";

const prisma = getPrismaClient();
const service = new TransactionService(
  new TransactionRepository(prisma),
  new AuditService(prisma),
  process.env.SYSTEM_CURRENCY ?? "USD",
);

export async function handleAddExpense(ctx: Context): Promise<void> {
  await ctx.reply("Usa el endpoint API para registrar gastos en esta base de implementacion.");
}

export async function handleAddIncome(ctx: Context): Promise<void> {
  await ctx.reply("Usa el endpoint API para registrar ingresos en esta base de implementacion.");
}

export { service };


