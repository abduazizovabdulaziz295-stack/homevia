export type NotificationType =
  | "NEW_ORDER"
  | "ORDER_STATUS_CHANGED"
  | "ORDER_CANCELLED"
  | "LOW_STOCK"
  | "NEW_CUSTOMER"
  | "WISHLIST_PRICE_DROP"
  | "WISHLIST_DISCOUNT"
  | "WISHLIST_BACK_IN_STOCK"
  | "SYSTEM";

export interface AppNotification {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}
