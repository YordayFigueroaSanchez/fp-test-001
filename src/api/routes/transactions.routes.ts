import { Router } from "express";
import { createTransactionSchema } from "./schemas/transactions.schema";
import { getPrismaClient } from "../../services/db/prisma.js";
import { AuditService } from "../../services/audit/audit.service";
import { TransactionRepository } from "../../services/transactions/transaction.repository";
import { TransactionService } from "../../services/transactions/transaction.service";

export const transactionsRouter = Router();

const prisma = getPrismaClient();
const service = new TransactionService(
  new TransactionRepository(prisma),
  new AuditService(prisma),
  process.env.SYSTEM_CURRENCY ?? "USD",
);

transactionsRouter.post("/v1/transactions", async (req, res) => {
  const parsed = createTransactionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = String(req.headers["x-user-id"] ?? "");
  const created = await service.create({ ...parsed.data, userId }, { actorType: "api", actorId: userId || null });
  return res.status(201).json(created);
});

transactionsRouter.get("/v1/transactions", async (req, res) => {
  const userId = String(req.headers["x-user-id"] ?? "");
  const rows = await service.listByUser(userId);
  return res.status(200).json(rows);
});


