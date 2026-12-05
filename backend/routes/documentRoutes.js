import express from "express";
import { getDealDocuments } from "../controllers/documentController.js";
import { protect } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

const documentsRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: Number(process.env.DOCS_RATE_LIMIT_MAX || 60),
  message: "Too many data-room requests. Please try again shortly.",
  keyPrefix: "documents",
});

router.get("/:dealId", documentsRateLimiter, protect, getDealDocuments);

export default router;
