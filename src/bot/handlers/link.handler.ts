import type { Context } from "grammy";

export async function handleLink(ctx: Context): Promise<void> {
  await ctx.reply("Usa /link <telegram_id> via API bridge para esta implementacion base.");
}
