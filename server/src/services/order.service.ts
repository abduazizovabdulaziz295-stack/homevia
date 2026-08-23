import { Order } from "../models/Order";

const DELIVERY_FEE = 30_000; // flat courier fee in UZS
const FREE_DELIVERY_THRESHOLD = 3_000_000;

export function calculateDeliveryFee(subtotal: number, method: "COURIER" | "PICKUP"): number {
  if (method === "PICKUP") return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}

export async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const prefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  const countToday = await Order.countDocuments({
    createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) },
  });
  const seq = String(countToday + 1).padStart(4, "0");
  return `${prefix}${String(now.getDate()).padStart(2, "0")}-${seq}`;
}
