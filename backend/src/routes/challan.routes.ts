import { Router } from "express";

import {
  createChallan,
  getChallans,
  getChallan,
  confirmChallan,
} from "../controllers/challan.controller";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize("ADMIN", "SALES"),
  createChallan
);

router.get(
  "/",
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getChallans
);

router.get(
  "/:id",
  authorize("ADMIN", "SALES", "WAREHOUSE", "ACCOUNTS"),
  getChallan
);

router.patch(
  "/:id/confirm",
  authorize("ADMIN", "SALES"),
  confirmChallan
);

export default router;