import { Router } from "express";
import {
  createCustomer,
  getCustomers,
  getCustomer,
  updateCustomer,
  addFollowUp,
} from "../controllers/customer.controller";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize("ADMIN", "SALES"),
  createCustomer
);

router.get(
  "/",
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getCustomers
);

router.get(
  "/:id",
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getCustomer
);

router.patch(
  "/:id",
  authorize("ADMIN", "SALES"),
  updateCustomer
);

router.post(
  "/:id/followup",
  authorize("ADMIN", "SALES"),
  addFollowUp
);

export default router;