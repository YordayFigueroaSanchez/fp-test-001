import { PrismaClient } from "@prisma/client";
import type { ActorContext } from "../auth/actor-context.js";

export type AuditableEntity = "transactions" | "categories" | "user_telegram";

export class AuditService {
  constructor(private readonly prisma: PrismaClient) {}

  async record(params: {
    entityName: AuditableEntity;
    entityId: string;
    operation: "insert" | "update" | "soft_delete" | "unlink";
    actor: ActorContext;
    beforeData?: unknown;
    afterData?: unknown;
  }): Promise<void> {
    await this.prisma.auditEvent.create({
      data: {
        entityName: params.entityName,
        entityId: params.entityId,
        operation: params.operation,
        actorType: params.actor.actorType,
        actorId: params.actor.actorId,
        beforeData: params.beforeData as never,
        afterData: params.afterData as never,
      },
    });
  }
}


