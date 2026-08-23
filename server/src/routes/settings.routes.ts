import { Router } from "express";
import * as settingsController from "../controllers/settings.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAdmin, requireSuperAdmin } from "../middleware/auth.middleware";
import { updateSettingsSchema } from "../validators/settings.validator";

const router = Router();

router.get("/", settingsController.getPublicSettings);
router.put("/", requireAdmin, requireSuperAdmin, validate(updateSettingsSchema), settingsController.updateSettings);
router.get("/admins", requireAdmin, requireSuperAdmin, settingsController.listAdmins);

export default router;
