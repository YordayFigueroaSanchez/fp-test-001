import type { PrismaClient } from "@prisma/client";

export class CategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: {
    ownerUserId?: string;
    name: string;
    type: "expense" | "income";
    scope: "global" | "personal";
    isSystem?: boolean;
  }) {
    return this.prisma.category.create({
      data: {
        ownerUserId: data.ownerUserId,
        name: data.name,
        type: data.type,
        scope: data.scope,
        isSystem: data.isSystem ?? false,
      },
    });
  }

  listVisible(userId: string, type?: "expense" | "income") {
    return this.prisma.category.findMany({
      where: {
        deletedAt: null,
        type,
        OR: [{ scope: "global" }, { scope: "personal", ownerUserId: userId }],
      },
      orderBy: [{ scope: "asc" }, { name: "asc" }],
    });
  }
}
