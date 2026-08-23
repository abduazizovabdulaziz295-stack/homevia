import { Router } from "express";
import { z } from "zod";
import * as wishlistController from "../controllers/wishlist.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", wishlistController.getWishlist);
router.post(
  "/",
  validate(z.object({ body: z.object({ productId: z.string().min(1) }) })),
  wishlistController.addToWishlist
);
router.delete("/:productId", wishlistController.removeFromWishlist);

export default router;
