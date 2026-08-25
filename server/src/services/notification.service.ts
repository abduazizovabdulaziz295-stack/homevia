import { Notification, NotificationType } from "../models/Notification";

/** Admin notifications have no `recipient` — every admin sees the same feed (there are typically only 1-2 admin accounts on a store this size). */
export async function notifyAdmin(
  type: NotificationType,
  title: string,
  message: string,
  link?: string,
  meta?: Record<string, unknown>
) {
  await Notification.create({ recipientType: "ADMIN", type, title, message, link, meta });
}

export async function notifyUser(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string,
  meta?: Record<string, unknown>
) {
  await Notification.create({ recipientType: "USER", recipient: userId, type, title, message, link, meta });
}
