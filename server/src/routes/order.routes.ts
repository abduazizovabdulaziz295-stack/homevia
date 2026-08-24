import { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import { createOrderSchema, updateOrderStatusSchema } from "../validators/order.validator";

const router = Router();

// Customer
router.post("/", requireAuth, validate(createOrderSchema), orderController.createOrder);
router.get("/my", requireAuth, orderController.getMyOrders);
router.get("/my/:id", requireAuth, orderController.getMyOrderById);
router.put("/my/:id/cancel", requireAuth, orderController.cancelMyOrder);

// Admin
router.get("/admin/all", requireAdmin, orderController.adminListOrders);
router.get("/admin/:id", requireAdmin, orderController.adminGetOrderById);
router.put(
  "/admin/:id/status",
  requireAdmin,
  validate(updateOrderStatusSchema),
  orderController.adminUpdateOrderStatus
);

export default router;
