import { Router } from "express";
import * as categoryController from "../controllers/category.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAdmin } from "../middleware/auth.middleware";
import { uploadProductImages } from "../middleware/upload.middleware";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validator";

const router = Router();

router.get("/", categoryController.listCategories);

router.get("/admin/all", requireAdmin, categoryController.adminListCategories);
router.post(
  "/admin",
  requireAdmin,
  uploadProductImages.single("image"),
  validate(createCategorySchema),
  categoryController.createCategory
);
router.put(
  "/admin/:id",
  requireAdmin,
  uploadProductImages.single("image"),
  validate(updateCategorySchema),
  categoryController.updateCategory
);
router.delete("/admin/:id", requireAdmin, categoryController.deleteCategory);

router.get("/:slug", categoryController.getCategoryBySlug);

export default router;
