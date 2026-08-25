import { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import { Notification } from "../models/Notification";

export const getMyNotifications = catchAsync(async (req: Request, res: Response) => {
  const [items, unreadCount] = await Promise.all([
    Notification.find({ recipientType: "USER", recipient: req.user!._id }).sort({ createdAt: -1 }).limit(30),
    Notification.countDocuments({ recipientType: "USER", recipient: req.user!._id, isRead: false }),
  ]);
  sendSuccess(res, items, "OK", 200, { unreadCount });
});

export const markMyNotificationRead = catchAsync(async (req: Request, res: Response) => {
  const notif = await Notification.findOne({ _id: req.params.id, recipientType: "USER", recipient: req.user!._id });
  if (!notif) throw ApiError.notFound("Notification not found");
  notif.isRead = true;
  await notif.save();
  sendSuccess(res, notif);
});

export const markAllMyNotificationsRead = catchAsync(async (req: Request, res: Response) => {
  await Notification.updateMany(
    { recipientType: "USER", recipient: req.user!._id, isRead: false },
    { $set: { isRead: true } }
  );
  sendSuccess(res, null, "All marked as read");
});

// ── Admin ──────────────────────────────────────────────────────────────

export const getAdminNotifications = catchAsync(async (_req: Request, res: Response) => {
  const [items, unreadCount] = await Promise.all([
    Notification.find({ recipientType: "ADMIN" }).sort({ createdAt: -1 }).limit(30),
    Notification.countDocuments({ recipientType: "ADMIN", isRead: false }),
  ]);
  sendSuccess(res, items, "OK", 200, { unreadCount });
});

export const markAdminNotificationRead = catchAsync(async (req: Request, res: Response) => {
  const notif = await Notification.findOne({ _id: req.params.id, recipientType: "ADMIN" });
  if (!notif) throw ApiError.notFound("Notification not found");
  notif.isRead = true;
  await notif.save();
  sendSuccess(res, notif);
});

export const markAllAdminNotificationsRead = catchAsync(async (_req: Request, res: Response) => {
  await Notification.updateMany({ recipientType: "ADMIN", isRead: false }, { $set: { isRead: true } });
  sendSuccess(res, null, "All marked as read");
});
