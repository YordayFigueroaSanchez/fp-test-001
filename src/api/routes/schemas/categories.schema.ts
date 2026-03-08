import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(2),
  type: z.enum(["expense", "income"]),
  scope: z.enum(["global", "personal"]),
});
