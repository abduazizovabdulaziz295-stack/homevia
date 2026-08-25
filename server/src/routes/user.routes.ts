import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import { updateProfileSchema, addAddressSchema, broadcastSchema } from "../validators/user.validator";

const router = Router();

router.put("/me", requireAuth, validate(updateProfileSchema), userController.updateProfile);
router.post("/me/addresses", requireAuth, validate(addAddressSchema), userController.addAddress);
router.delete("/me/addresses/:addressId", requireAuth, userController.removeAddress);

router.get("/admin/all", requireAdmin, userController.adminListCustomers);
router.post("/admin/broadcast", requireAdmin, validate(broadcastSchema), userController.adminBroadcastToSegment);
router.get("/admin/:id", requireAdmin, userController.adminGetCustomerById);

export default router;
