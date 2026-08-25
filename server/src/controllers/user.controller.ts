import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { User } from "../models/User";
import { Order } from "../models/Order";
import { computeCustomerStats, countSegments, CustomerSegment } from "../services/segment.service";
import { sendBroadcastMessage } from "../services/telegram.service";

export const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user!;
  Object.assign(user, req.body);
  await user.save();
  sendSuccess(res, user, "Profile updated");
});

export const addAddress = catchAsync(async (req: Request, res: Response) => {
  const user = req.user!;
  if (req.body.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  user.addresses.push(req.body);
  await user.save();
  sendSuccess(res, user, "Address added", 201);
});

export const removeAddress = catchAsync(async (req: Request, res: Response) => {
  const user = req.user!;
  user.addresses = user.addresses.filter(
    (a) => String(a._id) !== req.params.addressId
  ) as unknown as typeof user.addresses;
  await user.save();
  sendSuccess(res, user, "Address removed");
});

// ── Admin ──────────────────────────────────────────────────────────────

export const adminListCustomers = catchAsync(async (req: Request, res: Response) => {
  const q = req.query as Record<string, string | undefined>;
  const page = Number(q.page ?? 1);
  const limit = Number(q.limit ?? 20);

  const filter: Record<string, unknown> = {};
  if (q.search) {
    filter.$or = [
      { firstName: { $regex: q.search, $options: "i" } },
      { lastName: { $regex: q.search, $options: "i" } },
      { phone: { $regex: q.search, $options: "i" } },
      { telegramUsername: { $regex: q.search, $options: "i" } },
    ];
  }

  const stats = await computeCustomerStats();
  const segmentCounts = countSegments(stats);

  if (q.segment && q.segment !== "all") {
    const matchingIds = Array.from(stats.entries())
      .filter(([, s]) => s.segments.includes(q.segment as CustomerSegment))
      .map(([id]) => id);
    filter._id = { $in: matchingIds };
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const result = users.map((u) => {
    const s = stats.get(String(u._id));
    return {
      ...u.toObject(),
      totalSpent: s?.totalSpent ?? 0,
      ordersCount: s?.ordersCount ?? 0,
      lastOrderDate: s?.lastOrderDate ?? null,
      segments: s?.segments ?? [],
    };
  });

  sendSuccess(res, result, "OK", 200, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    segmentCounts,
  });
});

export const adminBroadcastToSegment = catchAsync(async (req: Request, res: Response) => {
  const { segment, message } = req.body as { segment: CustomerSegment | "all"; message: string };

  const stats = await computeCustomerStats();
  const targetIds =
    segment === "all"
      ? Array.from(stats.keys())
      : Array.from(stats.entries())
          .filter(([, s]) => s.segments.includes(segment))
          .map(([id]) => id);

  if (targetIds.length === 0) {
    return sendSuccess(res, { sentCount: 0 }, "Yuboriladigan mijoz topilmadi");
  }

  const users = await User.find({ _id: { $in: targetIds } }).select("telegramId");
  for (const u of users) {
    sendBroadcastMessage(u.telegramId, message);
  }

  sendSuccess(res, { sentCount: users.length }, "Xabar yuborildi");
});

export const adminGetCustomerById = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound("Customer not found");
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });
  sendSuccess(res, { user, orders });
});
