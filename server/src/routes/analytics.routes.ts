import { Router } from "express";
import * as analyticsController from "../controllers/analytics.controller";
import { requireAdmin } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAdmin);

router.get("/dashboard", analyticsController.getDashboard);
router.get("/best-products", analyticsController.getBestProducts);
router.get("/best-categories", analyticsController.getBestCategories);
router.get("/best-customers", analyticsController.getBestCustomers);

export default router;
