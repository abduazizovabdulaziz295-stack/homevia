import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "../config/env";
import { connectDB } from "../config/db";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { Admin } from "../models/Admin";
import { User } from "../models/User";
import { Order } from "../models/Order";
import { Settings } from "../models/Settings";
import { categorySeed } from "./categories";
import { productSeed } from "./products";
import { CATEGORY_IMAGES } from "./categoryImages";
import { toSlug } from "../utils/slug";
import { nanoid } from "nanoid";

function placeholderImages(categorySlug: string, productSlug: string) {
  const icons = CATEGORY_IMAGES[categorySlug];
  if (icons) {
    return icons.map((url, i) => ({
      url,
      key: `categories/${categorySlug}/placeholder-${i + 1}`,
      alt: productSlug,
    }));
  }
  // Fallback for a category with no generated icon yet.
  return [{ url: `https://picsum.photos/seed/${productSlug}/900/900`, key: `seed/${productSlug}/1.jpg`, alt: productSlug }];
}

async function seedCategories() {
  const map = new Map<string, mongoose.Types.ObjectId>();
  for (const c of categorySeed) {
    const image = CATEGORY_IMAGES[c.slug]
      ? { url: CATEGORY_IMAGES[c.slug][0], key: `categories/${c.slug}/placeholder-1` }
      : undefined;
    const category = await Category.findOneAndUpdate(
      { slug: c.slug },
      { $set: { ...c, ...(image ? { image } : {}) } },
      { upsert: true, new: true }
    );
    map.set(c.slug, category._id);
  }
  console.log(`[seed] ${map.size} categories ready`);
  return map;
}

async function seedProducts(categoryMap: Map<string, mongoose.Types.ObjectId>) {
  let created = 0;
  for (const p of productSeed) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) {
      console.warn(`[seed] Unknown category slug "${p.categorySlug}" for product "${p.name}" — skipped`);
      continue;
    }
    const slug = toSlug(p.name);
    const exists = await Product.findOne({ slug });
    if (exists) continue;

    const rating = Math.round((3.8 + Math.random() * 1.2) * 10) / 10;
    const reviewsCount = Math.floor(10 + Math.random() * 240);

    await Product.create({
      name: p.name,
      slug,
      category: categoryId,
      brand: p.brand,
      price: p.price,
      oldPrice: p.oldPrice,
      stock: p.stock,
      images: placeholderImages(p.categorySlug, slug),
      description: p.description,
      specifications: p.specifications,
      colors: p.colors,
      warranty: p.warranty,
      featured: p.featured ?? false,
      popular: p.popular ?? false,
      rating,
      reviewsCount,
      sku: `HV-${nanoid(8).toUpperCase()}`,
    });
    created += 1;
  }
  console.log(`[seed] ${created} products created (${productSeed.length - created} already existed)`);
}

async function seedSuperAdmin() {
  const existing = await Admin.findOne({ role: "SUPER_ADMIN" });
  if (existing) {
    console.log(`[seed] SUPER_ADMIN already exists (${existing.phone})`);
    return;
  }
  if (!env.superAdmin.password) {
    console.warn(
      "[seed] SUPER_ADMIN_PASSWORD is not set in .env — skipping super admin creation. " +
        "Set it and re-run `npm run seed` to create the admin account."
    );
    return;
  }
  const passwordHash = await bcrypt.hash(env.superAdmin.password, 12);
  const admin = await Admin.create({
    firstName: "Super",
    lastName: "Admin",
    phone: env.superAdmin.phone,
    passwordHash,
    role: "SUPER_ADMIN",
  });
  console.log(`[seed] SUPER_ADMIN created — phone: ${admin.phone} (password from .env)`);
}

async function seedSettings() {
  const existing = await Settings.findOne();
  if (existing) return;
  await Settings.create({});
  console.log("[seed] Default store settings created");
}

async function seedDemoCustomersAndOrders() {
  const existingCustomers = await User.countDocuments();
  if (existingCustomers > 0) {
    console.log(`[seed] ${existingCustomers} customers already exist — skipping demo customers`);
    return;
  }

  const demoNames = [
    ["Aziz", "Karimov"],
    ["Malika", "Yusupova"],
    ["Jasur", "Toshmatov"],
    ["Dilnoza", "Rahimova"],
    ["Sardor", "Aliyev"],
  ];

  const users = [];
  for (let i = 0; i < demoNames.length; i++) {
    const [firstName, lastName] = demoNames[i];
    const user = await User.create({
      telegramId: 900000000 + i,
      telegramUsername: `${firstName.toLowerCase()}_${lastName.toLowerCase()}`,
      firstName,
      lastName,
      phone: `+99890${1000000 + i}`,
      addresses: [
        { label: "Uy", city: "Toshkent", address: `Chilonzor ${10 + i}-kvartal`, isDefault: true },
      ],
      lastLoginAt: new Date(),
    });
    users.push(user);
  }
  console.log(`[seed] ${users.length} demo customers created`);

  const products = await Product.find().limit(20);
  if (products.length === 0) return;

  const statuses: Array<"PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"> = [
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "DELIVERED",
    "CANCELLED",
  ];

  let orderCount = 0;
  for (let i = 0; i < 18; i++) {
    const user = users[i % users.length];
    const product = products[Math.floor(Math.random() * products.length)];
    const quantity = 1 + Math.floor(Math.random() * 2);
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const daysAgo = Math.floor(Math.random() * 60);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    const subtotal = product.price * quantity;
    const deliveryFee = subtotal >= 3_000_000 ? 0 : 30_000;
    const total = subtotal + deliveryFee;

    await Order.create({
      orderNumber: `DEMO-${1000 + i}`,
      user: user._id,
      customer: {
        name: `${user.firstName} ${user.lastName}`,
        phone: user.phone,
        address: user.addresses[0]?.address ?? "Toshkent",
        city: "Toshkent",
      },
      items: [
        {
          product: product._id,
          name: product.name,
          image: product.images[0]?.url ?? "",
          price: product.price,
          quantity,
        },
      ],
      subtotal,
      discount: 0,
      deliveryFee,
      total,
      deliveryMethod: "COURIER",
      paymentMethod: "CASH",
      status,
      statusHistory: [{ status, changedAt: createdAt }],
      createdAt,
      updatedAt: createdAt,
    });
    orderCount += 1;
  }
  console.log(`[seed] ${orderCount} demo orders created`);
}

async function main() {
  await connectDB();

  const shouldClear = process.argv.includes("--clear");
  if (shouldClear) {
    console.log("[seed] --clear flag detected — wiping products, categories, orders, customers");
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Order.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const categoryMap = await seedCategories();
  await seedProducts(categoryMap);
  await seedSuperAdmin();
  await seedSettings();
  await seedDemoCustomersAndOrders();

  console.log("[seed] Done.");
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
