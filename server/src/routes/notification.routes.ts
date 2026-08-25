import { Router } from "express";
import * as notificationController from "../controllers/notification.controller";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";

const router = Router();

router.get("/my", requireAuth, notificationController.getMyNotifications);
router.put("/my/:id/read", requireAuth, notificationController.markMyNotificationRead);
router.put("/my/read-all", requireAuth, notificationController.markAllMyNotificationsRead);

router.get("/admin", requireAdmin, notificationController.getAdminNotifications);
router.put("/admin/:id/read", requireAdmin, notificationController.markAdminNotificationRead);
router.put("/admin/read-all", requireAdmin, notificationController.markAllAdminNotificationsRead);

export default router;
