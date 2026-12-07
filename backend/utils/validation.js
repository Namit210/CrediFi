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

export const createDealSchema = z
  .object({
    dealCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,20}$/, "Deal code must be 3-20 alphanumeric/hyphen characters")
      .optional(),
    title: z
      .string({ error: "Deal title is required" })
      .trim()
      .min(4, "Title must be at least 4 characters")
      .max(120, "Title must be at most 120 characters"),
    borrowerName: z
      .string()
      .trim()
      .min(2, "Borrower display name must be at least 2 characters")
      .max(100, "Borrower display name must be at most 100 characters")
      .optional(),
    assetType: z.enum(
      ["multifamily", "commercial", "residential", "industrial", "other"],
      { error: "Please select a valid asset type" }
    ),
    location: z
      .string({ error: "Location is required" })
      .trim()
      .min(2, "Location must be at least 2 characters")
      .max(120, "Location must be at most 120 characters"),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be at most 2000 characters")
      .optional()
      .default(""),
    targetAPY: z.coerce
      .number({ error: "Target APY must be a number" })
      .min(0.1, "Target APY must be at least 0.1%")
      .max(50, "Target APY must be at most 50%"),
    durationMonths: z.coerce
      .number({ error: "Duration must be a number" })
      .int("Duration must be a whole number of months")
      .min(1, "Duration must be at least 1 month")
      .max(360, "Duration must be at most 360 months"),
    minimumInvestment: z.coerce
      .number({ error: "Minimum investment must be a number" })
      .min(1, "Minimum investment must be at least $1")
      .max(10000000, "Minimum investment exceeds limit"),
    targetAmount: z.coerce
      .number({ error: "Target amount must be a number" })
      .min(100, "Target amount must be at least $100")
      .max(1000000000, "Target amount exceeds limit"),
    LTV: z.coerce
      .number({ error: "LTV must be a number" })
      .min(1, "LTV must be at least 1%")
      .max(100, "LTV cannot exceed 100%"),
    status: z.enum(["draft", "open"]).optional(),
  })
  .refine((data) => data.minimumInvestment <= data.targetAmount, {
    message: "Minimum investment cannot exceed target raise amount",
    path: ["minimumInvestment"],
  });

export const investSchema = z.object({
  dealId: z
    .string({ error: "Deal identifier is required" })
    .refine((val) => mongoose.isValidObjectId(val), "Invalid deal identifier"),
  amount: z.coerce
    .number({ error: "Investment amount must be a valid number" })
    .finite("Investment amount must be finite")
    .min(1, "Investment amount must be at least $1")
    .max(100000000, "Investment amount exceeds prototype limit"),
  note: z
    .string()
    .trim()
    .max(200, "Note must be at most 200 characters")
    .optional()
    .default(""),
});

export const adminDealStatusSchema = z.object({
  status: z.enum(
    ["draft", "pending_review", "open", "funded", "closed", "declined"],
    { error: "Invalid deal status" }
  ),
});

export const createDocumentSchema = z.object({
  title: z
    .string({ error: "Document title is required" })
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(120, "Title must be at most 120 characters"),
  category: z.enum(
    ["loan_summary", "property", "financial", "legal", "due_diligence", "other"],
    { error: "Please select a valid document category" }
  ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional()
    .default(""),
  fileName: z
    .string({ error: "Placeholder file name is required" })
    .trim()
    .min(3, "File name must be at least 3 characters")
    .max(120, "File name must be at most 120 characters"),
  fileType: z.string().trim().min(1).max(20).optional().default("PDF"),
  fileSize: z.coerce.number().int().min(0).max(500000000).optional().default(250000),
  visibility: z.enum(["public", "investors", "admin"]).optional().default("investors"),
  isPublished: z.boolean().optional().default(true),
});

export const updateDocumentSchema = z
  .object({
    isPublished: z.boolean().optional(),
    visibility: z.enum(["public", "investors", "admin"]).optional(),
  })
  .refine(
    (data) => data.isPublished !== undefined || data.visibility !== undefined,
    { message: "Provide at least one field to update" }
  );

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
