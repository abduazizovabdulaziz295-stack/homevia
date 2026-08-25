import { getBot } from "../bot/bot";
import { env } from "../config/env";
import { IOrder } from "../models/Order";
import { formatUZS } from "../utils/format";

function safe<T>(fn: () => Promise<T>): void {
  fn().catch((err) => console.error("[telegram.service]", err));
}

function telegram() {
  return getBot().telegram;
}

export function sendLoginIdMessage(chatId: number, loginId: string) {
  safe(() =>
    telegram().sendMessage(
      chatId,
      `🔐 *Saytga kirish*\n\nSizning LOGIN ID:\n\n\`${loginId}\`\n\nUshbu ID’ni saytdagi tegishli maydonga kiriting. ID 5 daqiqa amal qiladi. Agar bu so'rovni siz yubormagan bo'lsangiz, xabarni e'tiborsiz qoldiring.`,
      { parse_mode: "Markdown" }
    )
  );
}

export function sendVerificationCodeMessage(chatId: number, code: string) {
  safe(() =>
    telegram().sendMessage(
      chatId,
      `✅ *Tasdiqlash kodi*\n\nKodingiz:\n\n\`${code}\`\n\nKod 5 daqiqa amal qiladi. Hech kimga bu kodni bermang — do'kon xodimlari kodni so'ramaydi.`,
      { parse_mode: "Markdown" }
    )
  );
}

export function sendLoginSuccessMessage(chatId: number, firstName: string) {
  safe(() =>
    telegram().sendMessage(chatId, `👋 Salom, ${firstName}! Saytga muvaffaqiyatli kirdingiz.`)
  );
}

export const STATUS_LABELS: Record<string, string> = {
  PENDING: "Kutilmoqda",
  CONFIRMED: "Tasdiqlandi",
  PROCESSING: "Tayyorlanmoqda",
  SHIPPED: "Yetkazilmoqda",
  DELIVERED: "Yetkazib berildi",
  CANCELLED: "Bekor qilindi",
};

export function notifyAdminNewOrder(order: IOrder) {
  if (!env.telegramAdminChatId) return;
  const productLines = order.items
    .map((i) => `• ${i.name} x${i.quantity}`)
    .join("\n");

  const text =
    `🛒 *YANGI BUYURTMA*\n\n` +
    `Order: #${order.orderNumber}\n\n` +
    `Customer: ${order.customer.name}\n` +
    `Phone: ${order.customer.phone}\n\n` +
    `Products:\n${productLines}\n\n` +
    `Total:\n${formatUZS(order.total)}\n\n` +
    `Status:\n${order.status}`;

  safe(() =>
    telegram().sendMessage(env.telegramAdminChatId, text, { parse_mode: "Markdown" })
  );
}

export function notifyCustomerOrderStatus(chatId: number, order: IOrder) {
  safe(() =>
    telegram().sendMessage(
      chatId,
      `📦 Buyurtma #${order.orderNumber} holati yangilandi:\n\n*${STATUS_LABELS[order.status] ?? order.status}*`,
      { parse_mode: "Markdown" }
    )
  );
}

export function notifyAdminOrderCancelled(order: IOrder) {
  if (!env.telegramAdminChatId) return;
  const text =
    `❌ *BUYURTMA BEKOR QILINDI*\n\n` +
    `Order: #${order.orderNumber}\n` +
    `Customer: ${order.customer.name}\n` +
    `Phone: ${order.customer.phone}\n\n` +
    `Mijoz o'zi bekor qildi.`;

  safe(() => telegram().sendMessage(env.telegramAdminChatId, text, { parse_mode: "Markdown" }));
}

export function notifyAdminLowStock(productName: string, stock: number) {
  if (!env.telegramAdminChatId) return;
  safe(() =>
    telegram().sendMessage(
      env.telegramAdminChatId,
      `⚠️ *Ombordagi qoldiq kam*\n\n${productName} — qolgan: ${stock} dona`,
      { parse_mode: "Markdown" }
    )
  );
}

export function notifyAdminNewCustomer(name: string, phone: string) {
  if (!env.telegramAdminChatId) return;
  safe(() =>
    telegram().sendMessage(env.telegramAdminChatId, `👤 *Yangi mijoz ro'yxatdan o'tdi*\n\n${name}\n${phone}`, {
      parse_mode: "Markdown",
    })
  );
}

/** Only sends if the user has a linked Telegram chat (chatId is falsy for guests/never-logged-in — silently skipped). */
export function notifyWishlistUpdate(chatId: number | undefined, text: string) {
  if (!chatId) return;
  safe(() => telegram().sendMessage(chatId, text, { parse_mode: "Markdown" }));
}

/** Sends free-form admin-composed text (segment broadcasts). Plain text — admin input isn't Markdown-escaped. */
export function sendBroadcastMessage(chatId: number, text: string) {
  safe(() => telegram().sendMessage(chatId, text));
}
