import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getAdminOverview,
  getBorrowerOverview,
  getInvestorOverview,
} from "../controllers/portalController.js";

const router = express.Router();

router.get("/investor/overview", protect, authorize("investor"), getInvestorOverview);
router.get("/borrower/overview", protect, authorize("borrower"), getBorrowerOverview);
router.get("/admin/overview", protect, authorize("admin"), getAdminOverview);

export default router;
