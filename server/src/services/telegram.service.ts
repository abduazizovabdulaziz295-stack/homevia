import { getBot } from "../bot/bot";
import { env } from "../config/env";
import { IOrder } from "../models/Order";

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

function formatUZS(n: number): string {
  return new Intl.NumberFormat("uz-UZ").format(Math.round(n)) + " UZS";
}

const STATUS_LABELS: Record<string, string> = {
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
