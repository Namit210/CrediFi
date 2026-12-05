import express from "express";

import {
  getDeals,
  getDealById,
  getDealStats,
} from "../controllers/dealController.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

const dealsRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: Number(process.env.DEALS_RATE_LIMIT_MAX || 120),
  message: "Too many marketplace requests. Please slow down.",
  keyPrefix: "deals",
});

router.use(dealsRateLimiter);

router.get("/stats", getDealStats);
router.get("/", getDeals);
router.get("/:id", getDealById);

export default router;
