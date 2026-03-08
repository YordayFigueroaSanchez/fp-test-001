import { z } from "zod";
import type { ActorContext } from "../auth/actor-context.js";
import { AuditService } from "../audit/audit.service";
import { CategoryRepository } from "./category.repository";

const categorySchema = z.object({
  ownerUserId: z.string().uuid().optional(),
  name: z.string().min(2),
  type: z.enum(["expense", "income"]),
  scope: z.enum(["global", "personal"]),
});

export class CategoryService {
  constructor(
    private readonly repository: CategoryRepository,
    private readonly auditService: AuditService,
  ) {}

  async create(raw: unknown, actor: ActorContext) {
    const data = categorySchema.parse(raw);
    if (data.scope === "personal" && !data.ownerUserId) {
      throw new Error("ownerUserId is required for personal categories");
    }
    const category = await this.repository.create(data);
    await this.auditService.record({
      entityName: "categories",
      entityId: category.id,
      operation: "insert",
      actor,
      afterData: category as unknown as Record<string, unknown>,
    });
    return category;
  }

  listVisible(userId: string, type?: "expense" | "income") {
    return this.repository.listVisible(userId, type);
  }
}


