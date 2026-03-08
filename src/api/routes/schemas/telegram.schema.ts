import { z } from "zod";

export const linkTelegramSchema = z.object({
  telegramId: z.coerce.bigint().positive(),
  username: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});
