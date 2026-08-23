import { Telegraf } from "telegraf";
import { env } from "../config/env";
import { registerBotCommands } from "./commands";

let bot: Telegraf | null = null;

export function getBot(): Telegraf {
  if (!bot) {
    throw new Error("Telegram bot has not been initialized yet. Call initBot() first.");
  }
  return bot;
}

export function initBot(): Telegraf | null {
  if (!env.telegramBotToken) {
    console.warn(
      "[bot] TELEGRAM_BOT_TOKEN is not set — Telegram login & notifications are disabled."
    );
    return null;
  }

  bot = new Telegraf(env.telegramBotToken);

  registerBotCommands(bot);

  bot.catch((err) => {
    console.error("[bot] handler error:", err);
  });

  // Telegraf's launch() promise only resolves once the bot STOPS (it awaits
  // the polling loop's full lifetime), so it can't be used to signal a
  // successful start — log immediately instead, and reserve .catch() for a
  // genuine startup failure (e.g. an invalid token).
  bot.launch().catch((err) => {
    console.error("[bot] Telegram bot crashed:", err);
  });
  console.log(`[bot] Telegram bot starting (long polling) as @${env.telegramBotUsername || "unknown"}`);

  process.once("SIGINT", () => bot?.stop("SIGINT"));
  process.once("SIGTERM", () => bot?.stop("SIGTERM"));

  return bot;
}
