import mongoose from "mongoose";
import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address")
    .max(254, "Email address is too long"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must contain at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
  role: z
    .enum(["investor", "borrower"], {
      error: "Invalid registration role. Allowed roles: investor, borrower",
    })
    .optional()
    .default("investor"),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address")
    .max(254, "Email address is too long"),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export const dealsQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, "Search query must be 100 characters or fewer")
    .optional()
    .default(""),
  assetType: z
    .enum(["all", "multifamily", "commercial", "residential", "industrial", "other"])
    .optional()
    .default("all"),
  minAPY: z
    .preprocess((val) => {
      if (val === undefined || val === "" || val === "all") return undefined;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    }, z.number().min(0).max(100).optional()),
  sort: z
    .enum(["newest", "apy-high", "apy-low", "funding"])
    .optional()
    .default("newest"),
  page: z
    .preprocess((val) => {
      if (val === undefined || val === "") return 1;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    }, z.number().int().min(1).max(1000).default(1)),
  limit: z
    .preprocess((val) => {
      if (val === undefined || val === "") return 20;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    }, z.number().int().min(1).max(50).default(20)),
});

/**
 * Formats Zod issues into a field-level error map safe for API responses.
 */
export function formatZodErrors(zodError) {
  const fields = {};
  for (const issue of zodError.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "request";
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

/**
 * Validates MongoDB ObjectId syntax before querying.
 */
export function isValidObjectId(id) {
  return typeof id === "string" && mongoose.isValidObjectId(id);
}

/**
 * Escapes special regular-expression characters to prevent ReDoS/operator issues.
 */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Computes bounded funding progress percentage (0-100) with division-by-zero guard.
 */
export function calculateFundingProgress(fundedAmount, targetAmount) {
  const funded = Number(fundedAmount);
  const target = Number(targetAmount);
  if (!Number.isFinite(funded) || !Number.isFinite(target) || target <= 0 || funded <= 0) {
    return 0;
  }
  const percentage = (funded / target) * 100;
  return Math.min(100, Math.max(0, percentage));
}
