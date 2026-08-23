import { Telegraf, Context } from "telegraf";
import { AuthSession } from "../models/AuthSession";
import { User } from "../models/User";
import { Order } from "../models/Order";
import { generateLoginId, hashToken } from "../utils/generateCode";
import { sendLoginIdMessage } from "../services/telegram.service";

const LOGIN_ID_TTL_MS = 5 * 60 * 1000;

/**
 * Handles `/start` (plain) and `/start <sessionToken>` (deep link coming
 * from the "Telegram orqali kirish" button on the site). Telegram bots may
 * only message a user after that user has messaged the bot first — this is
 * why the login flow starts with the user opening the bot via deep link
 * rather than the backend pushing a message unprompted.
 */
async function handleStart(ctx: Context, payload?: string) {
  const chatId = ctx.chat?.id;
  const from = ctx.from;
  if (!chatId) return;

  if (!payload) {
    await ctx.reply(
      `👋 Xush kelibsiz *HOMEVIA* botiga!\n\nSaytga kirish uchun homevia.uz saytida "Telegram orqali kirish" tugmasini bosing.`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  const session = await AuthSession.findOne({ sessionToken: payload });
  if (!session || session.status !== "AWAITING_TELEGRAM" || session.expiresAt < new Date()) {
    await ctx.reply(
      "⚠️ Ushbu login havolasi eskirgan yoki noto'g'ri. Saytga qaytib, qaytadan urinib ko'ring."
    );
    return;
  }

  const loginId = generateLoginId();
  session.chatId = chatId;
  session.telegramSnapshot = {
    id: from?.id ?? chatId,
    username: from?.username,
    firstName: from?.first_name,
    lastName: from?.last_name,
  };
  session.loginIdHash = hashToken(loginId);
  session.loginIdExpiresAt = new Date(Date.now() + LOGIN_ID_TTL_MS);
  session.status = "LOGIN_ID_SENT";
  await session.save();

  sendLoginIdMessage(chatId, loginId);
}

async function handleHelp(ctx: Context) {
  await ctx.reply(
    "🛠 *Buyruqlar*\n\n" +
      "/start — botni ishga tushirish\n" +
      "/profile — profil ma'lumotlarim\n" +
      "/orders — buyurtmalarim\n" +
      "/help — yordam",
    { parse_mode: "Markdown" }
  );
}

async function handleProfile(ctx: Context) {
  const user = await User.findOne({ telegramId: ctx.from?.id });
  if (!user) {
    await ctx.reply("Siz hali ro'yxatdan o'tmagansiz. Saytda Telegram orqali kirib, profil yarating.");
    return;
  }
  await ctx.reply(
    `👤 *Profil*\n\nIsm: ${user.firstName} ${user.lastName ?? ""}\nTelefon: ${user.phone}\nRo'yxatdan o'tgan: ${user.createdAt.toLocaleDateString("uz-UZ")}`,
    { parse_mode: "Markdown" }
  );
}

async function handleOrders(ctx: Context) {
  const user = await User.findOne({ telegramId: ctx.from?.id });
  if (!user) {
    await ctx.reply("Siz hali ro'yxatdan o'tmagansiz.");
    return;
  }
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(5);
  if (orders.length === 0) {
    await ctx.reply("Sizda hali buyurtmalar yo'q.");
    return;
  }
  const lines = orders
    .map((o) => `#${o.orderNumber} — ${o.status} — ${new Intl.NumberFormat("uz-UZ").format(o.total)} UZS`)
    .join("\n");
  await ctx.reply(`📦 *So'nggi buyurtmalar*\n\n${lines}`, { parse_mode: "Markdown" });
}

export function registerBotCommands(bot: Telegraf) {
  bot.start((ctx) => {
    handleStart(ctx, ctx.startPayload).catch((err) => console.error("[bot] /start error", err));
  });
  bot.help((ctx) => {
    handleHelp(ctx).catch((err) => console.error("[bot] /help error", err));
  });
  bot.command("profile", (ctx) => {
    handleProfile(ctx).catch((err) => console.error("[bot] /profile error", err));
  });
  bot.command("orders", (ctx) => {
    handleOrders(ctx).catch((err) => console.error("[bot] /orders error", err));
  });
}
