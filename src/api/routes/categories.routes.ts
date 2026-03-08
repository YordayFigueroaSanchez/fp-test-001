import { Router } from "express";
import { getPrismaClient } from "../../services/db/prisma.js";
import { AuditService } from "../../services/audit/audit.service";
import { CategoryRepository } from "../../services/categories/category.repository";
import { CategoryService } from "../../services/categories/category.service";
import { createCategorySchema } from "./schemas/categories.schema";

const prisma = getPrismaClient();
const service = new CategoryService(new CategoryRepository(prisma), new AuditService(prisma));

export const categoriesRouter = Router();

categoriesRouter.post("/v1/categories", async (req, res) => {
  const parsed = createCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const userId = String(req.headers["x-user-id"] ?? "");
  const category = await service.create(
    { ...parsed.data, ownerUserId: parsed.data.scope === "personal" ? userId : undefined },
    { actorType: "api", actorId: userId || null },
  );
  return res.status(201).json(category);
});

categoriesRouter.get("/v1/categories", async (req, res) => {
  const userId = String(req.headers["x-user-id"] ?? "");
  const type = typeof req.query.type === "string" ? (req.query.type as "expense" | "income") : undefined;
  const categories = await service.listVisible(userId, type);
  return res.status(200).json(categories);
});


