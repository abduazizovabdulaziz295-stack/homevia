import { Router } from "express";
import * as productController from "../controllers/product.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAdmin } from "../middleware/auth.middleware";
import { uploadProductImages } from "../middleware/upload.middleware";
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} from "../validators/product.validator";

const router = Router();

// Public
router.get("/", validate(listProductsQuerySchema), productController.listProducts);

// Admin (declared before the dynamic "/:slug" route below so it takes precedence)
router.get("/admin/all", requireAdmin, productController.adminListProducts);
router.get("/admin/:id", requireAdmin, productController.adminGetProductById);
router.post(
  "/admin",
  requireAdmin,
  uploadProductImages.array("images", 10),
  validate(createProductSchema),
  productController.createProduct
);
router.put(
  "/admin/:id",
  requireAdmin,
  uploadProductImages.array("images", 10),
  validate(updateProductSchema),
  productController.updateProduct
);
router.delete("/admin/:id/image", requireAdmin, productController.removeProductImage);
router.delete("/admin/:id", requireAdmin, productController.deleteProduct);

// Public dynamic routes (must come after the static "/admin/*" routes above)
router.get("/:slug", productController.getProductBySlug);
router.get("/:slug/related", productController.getRelatedProducts);

export default router;
