import { z } from "zod";

export const createTransactionSchema = z.object({
  categoryId: z.string().uuid().optional(),
  type: z.enum(["expense", "income"]),
  amount: z.coerce.number().positive(),
  currencyCode: z.string().length(3),
  transactionDate: z.coerce.date(),
  description: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
