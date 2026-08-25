export interface ProductImage {
  url: string;
  key: string;
  alt?: string;
}

export interface Specification {
  key: string;
  value: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: { url: string; key: string };
  icon?: string;
  order: number;
  isActive: boolean;
  productCount?: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category: Category | string;
  brand: string;
  price: number;
  oldPrice?: number;
  discount: number;
  rating: number;
  reviewsCount: number;
  stock: number;
  images: ProductImage[];
  description: string;
  specifications: Specification[];
  colors: string[];
  warranty: string;
  featured: boolean;
  popular: boolean;
  isActive: boolean;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  _id?: string;
  label: string;
  city: string;
  address: string;
  isDefault: boolean;
}

export interface User {
  _id: string;
  telegramId: number;
  telegramUsername?: string;
  firstName: string;
  lastName?: string;
  phone: string;
  avatar?: string;
  addresses: Address[];
  role: "USER";
  isActive: boolean;
  createdAt: string;
}

export interface Admin {
  _id: string;
  firstName: string;
  lastName?: string;
  phone: string;
  avatar?: string;
  role: "ADMIN" | "SUPER_ADMIN";
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  color?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user?: string | User;
  customer: { name: string; phone: string; address: string; city: string; comment?: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  deliveryFee: number;
  total: number;
  deliveryMethod: "COURIER" | "PICKUP";
  paymentMethod: "CASH" | "CARD" | "ONLINE";
  status: OrderStatus;
  statusHistory: { status: OrderStatus; changedAt: string; note?: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  color?: string;
}

export interface Cart {
  _id: string;
  items: CartItem[];
}

export interface Wishlist {
  _id: string;
  products: Product[];
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    segmentCounts?: Record<CustomerSegment, number>;
  };
}

export type CustomerSegment = "vip" | "new" | "active" | "inactive";

export type DiscountType = "PERCENT" | "FIXED";

export interface PromoCode {
  _id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  startsAt?: string;
  expiresAt?: string;
  applicableCategory?: Category | string;
  newCustomersOnly: boolean;
  maxUses?: number;
  maxUsesPerCustomer: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  logoUrl?: string;
  phone: string;
  email: string;
  telegram: string;
  instagram?: string;
  address: string;
  workingHours: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  currency: string;
  mapEmbedUrl?: string;
}
