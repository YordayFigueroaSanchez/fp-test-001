import { z } from "zod";
import type { ActorContext } from "../auth/actor-context.js";
import { AuditService } from "../audit/audit.service";
import { TelegramLinkRepository } from "./telegram-link.repository";

const linkSchema = z.object({
  userId: z.string().uuid(),
  telegramId: z.bigint().positive(),
  username: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export class TelegramLinkService {
  constructor(
    private readonly repository: TelegramLinkRepository,
    private readonly auditService: AuditService,
  ) {}

  async link(raw: unknown, actor: ActorContext) {
    const data = linkSchema.parse(raw);
    const existing = await this.repository.findActiveByTelegramId(data.telegramId);
    if (existing && existing.userId !== data.userId) {
      throw new Error("telegram_id is already linked to another user");
    }
    const linked = await this.repository.createOrRelink(data);
    await this.auditService.record({
      entityName: "user_telegram",
      entityId: linked.id,
      operation: "insert",
      actor,
      afterData: linked as unknown as Record<string, unknown>,
    });
    return linked;
  }
}


