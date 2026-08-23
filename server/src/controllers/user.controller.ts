import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { User } from "../models/User";
import { Order } from "../models/Order";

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

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const spendByUser = await Order.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) }, status: { $ne: "CANCELLED" } } },
    { $group: { _id: "$user", totalSpent: { $sum: "$total" }, orders: { $sum: 1 } } },
  ]);
  const spendMap = new Map(spendByUser.map((s) => [String(s._id), s]));

  const result = users.map((u) => ({
    ...u.toObject(),
    totalSpent: spendMap.get(String(u._id))?.totalSpent ?? 0,
    ordersCount: spendMap.get(String(u._id))?.orders ?? 0,
  }));

  sendSuccess(res, result, "OK", 200, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
});

export const adminGetCustomerById = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound("Customer not found");
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });
  sendSuccess(res, { user, orders });
});
