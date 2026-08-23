import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { authLimiter, verifyLimiter } from "../middleware/rateLimit.middleware";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import {
  verifyIdSchema,
  verifyCodeSchema,
  completeProfileSchema,
  adminLoginSchema,
} from "../validators/auth.validator";

const router = Router();

// Telegram authentication flow
router.post("/start", authLimiter, authController.startAuth);
router.get("/session/:token/status", authController.getSessionStatus);
router.post("/verify-id", verifyLimiter, validate(verifyIdSchema), authController.verifyLoginId);
router.post("/verify-code", verifyLimiter, validate(verifyCodeSchema), authController.verifyCode);
router.post(
  "/complete-profile",
  authLimiter,
  validate(completeProfileSchema),
  authController.completeProfile
);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.getMe);

// Admin authentication (phone + password — separate from customer Telegram login)
router.post("/admin/login", authLimiter, validate(adminLoginSchema), authController.adminLogin);
router.post("/admin/logout", authController.adminLogout);
router.get("/admin/me", requireAdmin, authController.getMeAdmin);

export default router;
