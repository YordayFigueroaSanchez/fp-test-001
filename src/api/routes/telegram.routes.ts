import { Router } from "express";
import { getPrismaClient } from "../../services/db/prisma.js";
import { AuditService } from "../../services/audit/audit.service";
import { TelegramLinkRepository } from "../../services/telegram/telegram-link.repository";
import { TelegramLinkService } from "../../services/telegram/telegram-link.service";
import { linkTelegramSchema } from "./schemas/telegram.schema";

const prisma = getPrismaClient();
const service = new TelegramLinkService(new TelegramLinkRepository(prisma), new AuditService(prisma));

export const telegramRouter = Router();

telegramRouter.post("/v1/telegram/link", async (req, res) => {
  const parsed = linkTelegramSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = String(req.headers["x-user-id"] ?? "");
  const linked = await service.link({ userId, ...parsed.data }, { actorType: "api", actorId: userId || null });
  return res.status(201).json(linked);
});


