import { Router } from "express";
import * as promoController from "../controllers/promo.controller";
import { validate } from "../middleware/validate.middleware";
import { optionalAuth, requireAdmin } from "../middleware/auth.middleware";
import { validatePromoSchema, createPromoCodeSchema, updatePromoCodeSchema } from "../validators/promo.validator";

const router = Router();

router.post("/validate", optionalAuth, validate(validatePromoSchema), promoController.validatePromo);

router.get("/admin/all", requireAdmin, promoController.adminListPromoCodes);
router.post("/admin", requireAdmin, validate(createPromoCodeSchema), promoController.createPromoCode);
router.put("/admin/:id", requireAdmin, validate(updatePromoCodeSchema), promoController.updatePromoCode);
router.delete("/admin/:id", requireAdmin, promoController.deletePromoCode);

export default router;
