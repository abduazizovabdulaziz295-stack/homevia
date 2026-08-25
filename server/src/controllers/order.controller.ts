import { Request, Response } from "express";
import { FilterQuery } from "mongoose";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { Order, IOrder, OrderStatus } from "../models/Order";
import { Product } from "../models/Product";
import { Cart } from "../models/Cart";
import { User } from "../models/User";
import { calculateDeliveryFee, generateOrderNumber } from "../services/order.service";
import { evaluatePromoCode, incrementPromoUsage } from "../services/promo.service";
import { notifyAdminNewOrder, notifyAdminOrderCancelled, notifyCustomerOrderStatus } from "../services/telegram.service";

export const createOrder = catchAsync(async (req: Request, res: Response) => {
  const { items, customer, deliveryMethod, paymentMethod, promoCode } = req.body;

  const productIds = items.map((i: { productId: string }) => i.productId);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  let subtotal = 0;
  const orderItems = [];
  const evalItems = [];
  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) throw ApiError.badRequest(`Product ${item.productId} not found`);
    if (product.stock < item.quantity) {
      throw ApiError.badRequest(`"${product.name}" uchun yetarli miqdor yo'q (qolgan: ${product.stock})`);
    }
    subtotal += product.price * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0]?.url ?? "",
      price: product.price,
      quantity: item.quantity,
      color: item.color,
    });
    evalItems.push({ product, quantity: item.quantity });
  }

  let discount = 0;
  let appliedPromo: Awaited<ReturnType<typeof evaluatePromoCode>>["promo"] | null = null;
  if (promoCode) {
    const result = await evaluatePromoCode(promoCode, evalItems, req.user!.id);
    discount = result.discountAmount;
    appliedPromo = result.promo;
  }

  const deliveryFee = calculateDeliveryFee(subtotal, deliveryMethod);
  const total = Math.max(0, subtotal - discount) + deliveryFee;
  const orderNumber = await generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    user: req.user!._id,
    customer,
    items: orderItems,
    subtotal,
    discount,
    promoCode: appliedPromo?.code,
    deliveryFee,
    total,
    deliveryMethod,
    paymentMethod,
    status: "PENDING",
  });

  await Promise.all(
    orderItems.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.quantity } }))
  );

  if (appliedPromo) await incrementPromoUsage(appliedPromo.id);

  await Cart.updateOne({ user: req.user!._id }, { $set: { items: [] } });

  notifyAdminNewOrder(order);

  sendSuccess(res, order, "Order created", 201);
});

export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const orders = await Order.find({ user: req.user!._id }).sort({ createdAt: -1 });
  sendSuccess(res, orders);
});

export const getMyOrderById = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!._id });
  if (!order) throw ApiError.notFound("Order not found");
  sendSuccess(res, order);
});

const CUSTOMER_CANCELLABLE_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED"];

export const cancelMyOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!._id });
  if (!order) throw ApiError.notFound("Order not found");

  if (!CUSTOMER_CANCELLABLE_STATUSES.includes(order.status)) {
    throw ApiError.badRequest(
      "Bu buyurtma allaqachon tayyorlanmoqda — uni bekor qilish uchun biz bilan bog'laning"
    );
  }

  await Promise.all(
    order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } }))
  );

  order.status = "CANCELLED";
  order.statusHistory.push({ status: "CANCELLED", changedAt: new Date(), note: "Mijoz tomonidan bekor qilindi" });
  await order.save();

  notifyAdminOrderCancelled(order);

  sendSuccess(res, order, "Order cancelled");
});

// ── Admin ──────────────────────────────────────────────────────────────

export const adminListOrders = catchAsync(async (req: Request, res: Response) => {
  const q = req.query as Record<string, string | undefined>;
  const page = Number(q.page ?? 1);
  const limit = Number(q.limit ?? 20);

  const filter: FilterQuery<IOrder> = {};
  if (q.status) filter.status = q.status;
  if (q.search) {
    filter.$or = [
      { orderNumber: { $regex: q.search, $options: "i" } },
      { "customer.name": { $regex: q.search, $options: "i" } },
      { "customer.phone": { $regex: q.search, $options: "i" } },
    ];
  }
  if (q.from || q.to) {
    filter.createdAt = {};
    if (q.from) filter.createdAt.$gte = new Date(q.from);
    if (q.to) filter.createdAt.$lte = new Date(q.to);
  }

  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "firstName lastName phone telegramUsername")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  sendSuccess(res, items, "OK", 200, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
});

export const adminGetOrderById = catchAsync(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "firstName lastName phone telegramUsername telegramId"
  );
  if (!order) throw ApiError.notFound("Order not found");
  sendSuccess(res, order);
});

export const adminUpdateOrderStatus = catchAsync(async (req: Request, res: Response) => {
  const { status, note, notifyCustomer } = req.body as {
    status: OrderStatus;
    note?: string;
    notifyCustomer: boolean;
  };

  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound("Order not found");

  if (status === "CANCELLED" && order.status !== "CANCELLED") {
    await Promise.all(
      order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } }))
    );
  }

  order.status = status;
  order.statusHistory.push({ status, changedAt: new Date(), note });
  await order.save();

  if (notifyCustomer && order.user) {
    const user = await User.findById(order.user);
    if (user) notifyCustomerOrderStatus(user.telegramId, order);
  }

  sendSuccess(res, order, "Order status updated");
});
