import { Router } from "express";
import authRoutes from "./auth.routes";
import productRoutes from "./product.routes";
import categoryRoutes from "./category.routes";
import orderRoutes from "./order.routes";
import userRoutes from "./user.routes";
import cartRoutes from "./cart.routes";
import wishlistRoutes from "./wishlist.routes";
import analyticsRoutes from "./analytics.routes";
import settingsRoutes from "./settings.routes";
import promoRoutes from "./promo.routes";
import notificationRoutes from "./notification.routes";

const router = Router();

router.get("/health", (_req, res) => res.json({ success: true, message: "HOMEVIA API is running" }));

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/orders", orderRoutes);
router.use("/users", userRoutes);
router.use("/cart", cartRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/settings", settingsRoutes);
router.use("/promo", promoRoutes);
router.use("/notifications", notificationRoutes);

export default router;
