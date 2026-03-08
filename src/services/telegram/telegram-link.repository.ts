import type { PrismaClient } from "@prisma/client";

export class TelegramLinkRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createOrRelink(data: {
    userId: string;
    telegramId: bigint;
    username?: string;
    firstName?: string;
    lastName?: string;
  }) {
    return this.prisma.userTelegramLink.create({
      data: {
        userId: data.userId,
        telegramId: data.telegramId,
        username: data.username,
        firstName: data.firstName,
        lastName: data.lastName,
      },
    });
  }

  findActiveByTelegramId(telegramId: bigint) {
    return this.prisma.userTelegramLink.findFirst({
      where: { telegramId, unlinkedAt: null },
    });
  }
}
