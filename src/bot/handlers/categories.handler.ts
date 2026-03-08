import type { Context } from "grammy";

export async function handleCategories(ctx: Context): Promise<void> {
  await ctx.reply("Consulta categorias desde API o integra lectura en este handler.");
}
