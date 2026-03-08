import type { Prisma, PrismaClient } from "@prisma/client";

export class TransactionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: {
    userId: string;
    categoryId?: string;
    type: "expense" | "income";
    amount: number;
    currencyCode: string;
    transactionDate: Date;
    description?: string;
    metadata?: Record<string, unknown>;
  }) {
    return this.prisma.transaction.create({
      data: {
        userId: data.userId,
        categoryId: data.categoryId,
        type: data.type,
        amount: data.amount,
        currencyCode: data.currencyCode,
        transactionDate: data.transactionDate,
        description: data.description,
        metadata: (data.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  findByUser(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId, deletedAt: null },
      orderBy: { transactionDate: "desc" },
    });
  }
}
