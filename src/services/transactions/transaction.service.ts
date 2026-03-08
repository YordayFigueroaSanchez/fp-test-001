import { z } from "zod";
import type { ActorContext } from "../auth/actor-context.js";
import { AuditService } from "../audit/audit.service";
import { moneySchema } from "../validation/common.schema";
import { TransactionRepository } from "./transaction.repository";

const createTransactionSchema = z.object({
  userId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
  type: z.enum(["expense", "income"]),
  amount: moneySchema,
  currencyCode: z.string().length(3),
  transactionDate: z.coerce.date(),
  description: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export class TransactionService {
  constructor(
    private readonly repository: TransactionRepository,
    private readonly auditService: AuditService,
    private readonly systemCurrency: string,
  ) {}

  async create(raw: unknown, actor: ActorContext) {
    const data = createTransactionSchema.parse(raw) as {
      userId: string;
      categoryId?: string;
      type: "expense" | "income";
      amount: number;
      currencyCode: string;
      transactionDate: Date;
      description?: string;
      metadata?: Record<string, unknown>;
    };
    if (data.currencyCode.toUpperCase() !== this.systemCurrency.toUpperCase()) {
      throw new Error("Currency does not match system currency");
    }
    const created = await this.repository.create({ ...data, currencyCode: data.currencyCode.toUpperCase() });
    await this.auditService.record({
      entityName: "transactions",
      entityId: created.id,
      operation: "insert",
      actor,
      afterData: created as unknown as Record<string, unknown>,
    });
    return created;
  }

  listByUser(userId: string) {
    return this.repository.findByUser(userId);
  }
}


