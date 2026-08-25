import { User } from "../models/User";
import { Order } from "../models/Order";

export const VIP_SPEND_THRESHOLD = 5_000_000;
export const NEW_CUSTOMER_DAYS = 30;
export const INACTIVE_DAYS = 90;

export type CustomerSegment = "vip" | "new" | "active" | "inactive";

export interface CustomerStats {
  totalSpent: number;
  ordersCount: number;
  lastOrderDate: Date | null;
  segments: CustomerSegment[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Computes spend/order stats and segment tags for every customer. Small store scale — full scan is cheap. */
export async function computeCustomerStats(): Promise<Map<string, CustomerStats>> {
  const [orderStats, users] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: "CANCELLED" } } },
      { $group: { _id: "$user", totalSpent: { $sum: "$total" }, ordersCount: { $sum: 1 }, lastOrderDate: { $max: "$createdAt" } } },
    ]),
    User.find().select("_id createdAt").lean(),
  ]);

  const orderMap = new Map(orderStats.map((s) => [String(s._id), s]));
  const now = Date.now();

  const result = new Map<string, CustomerStats>();
  for (const u of users) {
    const stat = orderMap.get(String(u._id));
    const totalSpent: number = stat?.totalSpent ?? 0;
    const ordersCount: number = stat?.ordersCount ?? 0;
    const lastOrderDate: Date | null = stat?.lastOrderDate ?? null;

    const daysSinceRegistered = (now - u.createdAt.getTime()) / DAY_MS;
    const daysSinceLastOrder = lastOrderDate ? (now - lastOrderDate.getTime()) / DAY_MS : null;

    const segments: CustomerSegment[] = [];
    if (totalSpent >= VIP_SPEND_THRESHOLD) segments.push("vip");
    if (daysSinceRegistered <= NEW_CUSTOMER_DAYS) segments.push("new");
    if (daysSinceLastOrder !== null && daysSinceLastOrder <= NEW_CUSTOMER_DAYS) segments.push("active");
    if (
      (daysSinceLastOrder !== null && daysSinceLastOrder > INACTIVE_DAYS) ||
      (daysSinceLastOrder === null && daysSinceRegistered > NEW_CUSTOMER_DAYS)
    ) {
      segments.push("inactive");
    }

    result.set(String(u._id), { totalSpent, ordersCount, lastOrderDate, segments });
  }
  return result;
}

export function countSegments(stats: Map<string, CustomerStats>): Record<CustomerSegment, number> {
  const counts: Record<CustomerSegment, number> = { vip: 0, new: 0, active: 0, inactive: 0 };
  for (const s of stats.values()) {
    for (const seg of s.segments) counts[seg]++;
  }
  return counts;
}
