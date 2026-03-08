import { z } from "zod";

export const uuidSchema = z.string().uuid();
export const moneySchema = z.coerce.number().positive();
export const dateSchema = z.coerce.date();
