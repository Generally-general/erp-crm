import { Router } from "express";

import {
  createProduct,
  getProducts,
  updateProduct,
  getStockMovements,
} from "../controllers/product.controller";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize("ADMIN", "WAREHOUSE"),
  createProduct
);

router.get(
  "/",
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getProducts
);

router.patch(
  "/:id",
  authorize("ADMIN", "WAREHOUSE"),
  updateProduct
);

router.get(
  "/stock/logs",
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getStockMovements
);

export default router;