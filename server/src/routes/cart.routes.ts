import { Router } from "express";
import * as cartController from "../controllers/cart.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAuth } from "../middleware/auth.middleware";
import { addToCartSchema, updateCartItemSchema } from "../validators/cart.validator";

const router = Router();

router.use(requireAuth);

router.get("/", cartController.getCart);
router.post("/", validate(addToCartSchema), cartController.addToCart);
router.post("/merge", cartController.mergeCart);
router.put("/:productId", validate(updateCartItemSchema), cartController.updateCartItem);
router.delete("/:productId", cartController.removeCartItem);
router.delete("/", cartController.clearCart);

export default router;
