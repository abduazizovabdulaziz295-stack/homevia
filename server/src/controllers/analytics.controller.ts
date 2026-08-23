import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { sendSuccess } from "../utils/ApiResponse";
import { Order } from "../models/Order";
import { User } from "../models/User";
import { Product } from "../models/Product";
import { resolveRange, RangeKey } from "../utils/dateRange";

export const getDashboard = catchAsync(async (req: Request, res: Response) => {
  const range = req.query.range as RangeKey | undefined;
  const { start, end } = resolveRange(range);
  const dateFilter = { createdAt: { $gte: start, $lte: end } };

  const [
    totalSales,
    totalOrders,
    totalCustomers,
    totalProducts,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    lowStockProducts,
    newCustomers,
    revenueSeries,
    ordersSeries,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { ...dateFilter, status: { $ne: "CANCELLED" } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.countDocuments(dateFilter),
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments({ ...dateFilter, status: "PENDING" }),
    Order.countDocuments({ ...dateFilter, status: "DELIVERED" }),
    Order.countDocuments({ ...dateFilter, status: "CANCELLED" }),
    Product.countDocuments({ stock: { $lte: 5 } }),
    User.countDocuments(dateFilter),
    Order.aggregate([
      { $match: { ...dateFilter, status: { $ne: "CANCELLED" } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  sendSuccess(res, {
    totals: {
      totalSales: totalSales[0]?.total ?? 0,
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      lowStockProducts,
      newCustomers,
    },
    charts: {
      revenue: revenueSeries.map((r) => ({ date: r._id, value: r.revenue })),
      orders: ordersSeries.map((o) => ({ date: o._id, value: o.orders })),
    },
    range: range ?? "30d",
  });
});

export const getBestProducts = catchAsync(async (req: Request, res: Response) => {
  const { start, end } = resolveRange(req.query.range as RangeKey | undefined);
  const best = await Order.aggregate([
    { $match: { createdAt: { $gte: start, $lte: end }, status: { $ne: "CANCELLED" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $first: "$items.name" },
        image: { $first: "$items.image" },
        unitsSold: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { unitsSold: -1 } },
    { $limit: 10 },
  ]);
  sendSuccess(res, best);
});

export const getBestCategories = catchAsync(async (req: Request, res: Response) => {
  const { start, end } = resolveRange(req.query.range as RangeKey | undefined);
  const best = await Order.aggregate([
    { $match: { createdAt: { $gte: start, $lte: end }, status: { $ne: "CANCELLED" } } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.product",
        foreignField: "_id",
        as: "productDoc",
      },
    },
    { $unwind: "$productDoc" },
    {
      $lookup: {
        from: "categories",
        localField: "productDoc.category",
        foreignField: "_id",
        as: "categoryDoc",
      },
    },
    { $unwind: "$categoryDoc" },
    {
      $group: {
        _id: "$categoryDoc._id",
        name: { $first: "$categoryDoc.name" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        unitsSold: { $sum: "$items.quantity" },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 10 },
  ]);
  sendSuccess(res, best);
});

export const getBestCustomers = catchAsync(async (req: Request, res: Response) => {
  const { start, end } = resolveRange(req.query.range as RangeKey | undefined);
  const best = await Order.aggregate([
    { $match: { createdAt: { $gte: start, $lte: end }, status: { $ne: "CANCELLED" }, user: { $ne: null } } },
    {
      $group: {
        _id: "$user",
        totalSpent: { $sum: "$total" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { totalSpent: -1 } },
    { $limit: 10 },
    {
      $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 1,
        totalSpent: 1,
        orders: 1,
        "user.firstName": 1,
        "user.lastName": 1,
        "user.phone": 1,
        "user.telegramUsername": 1,
      },
    },
  ]);
  sendSuccess(res, best);
});
