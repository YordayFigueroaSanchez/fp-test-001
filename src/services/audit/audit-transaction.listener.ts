import { AuditService } from "./audit.service";

export async function emitTransactionAudit(
  auditService: AuditService,
  payload: {
    transactionId: string;
    actorType: "api" | "bot" | "system";
    actorId: string | null;
    afterData: Record<string, unknown>;
  },
): Promise<void> {
  await auditService.record({
    entityName: "transactions",
    entityId: payload.transactionId,
    operation: "insert",
    actor: { actorType: payload.actorType, actorId: payload.actorId },
    afterData: payload.afterData,
  });
}

