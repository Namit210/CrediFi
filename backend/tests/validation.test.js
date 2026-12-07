import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateFundingProgress,
  dealsQuerySchema,
  escapeRegex,
  isValidObjectId,
  loginSchema,
  registerSchema,
} from "../utils/validation.js";
import { getCookieOptions } from "../controllers/authController.js";

test("calculateFundingProgress guards zero/invalid targets and caps at 100%", () => {
  assert.equal(calculateFundingProgress(500, 1000), 50);
  assert.equal(calculateFundingProgress(1500, 1000), 100);
  assert.equal(calculateFundingProgress(100, 0), 0);
  assert.equal(calculateFundingProgress(100, -500), 0);
  assert.equal(calculateFundingProgress(-50, 1000), 0);
  assert.equal(calculateFundingProgress("bad", 1000), 0);
});

test("registerSchema normalizes email and rejects admin self-registration", () => {
  const valid = registerSchema.safeParse({
    name: "  Alice Investor  ",
    email: "  ALICE@Example.COM ",
    password: "password123",
    role: "investor",
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.email, "alice@example.com");
  assert.equal(valid.data.name, "Alice Investor");

  const adminAttempt = registerSchema.safeParse({
    name: "Eve Admin",
    email: "eve@example.com",
    password: "password123",
    role: "admin",
  });
  assert.equal(adminAttempt.success, false);
});

test("loginSchema rejects NoSQL operator objects", () => {
  const injection = loginSchema.safeParse({
    email: { $ne: "" },
    password: { $gt: "" },
  });
  assert.equal(injection.success, false);
});

test("dealsQuerySchema validates and caps pagination and sort values", () => {
  const valid = dealsQuerySchema.safeParse({
    q: "Austin",
    assetType: "multifamily",
    minAPY: "10",
    sort: "apy-high",
    page: "2",
    limit: "10",
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.minAPY, 10);
  assert.equal(valid.data.page, 2);
  assert.equal(valid.data.limit, 10);

  const overCap = dealsQuerySchema.safeParse({ limit: "500" });
  assert.equal(overCap.success, false);

  const badSort = dealsQuerySchema.safeParse({ sort: "invalid" });
  assert.equal(badSort.success, false);
});

test("isValidObjectId and escapeRegex handle malformed inputs safely", () => {
  assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isValidObjectId("not-an-object-id"), false);
  assert.equal(escapeRegex("a+b(c)?[d]"), "a\\+b\\(c\\)\\?\\[d\\]");
});

test("getCookieOptions switches to SameSite=None and Secure for HTTPS/Render deployments", () => {
  const prevEnv = process.env.NODE_ENV;
  const prevClient = process.env.CLIENT_URL;
  const prevRender = process.env.RENDER;

  try {
    process.env.NODE_ENV = "development";
    process.env.CLIENT_URL = "http://localhost:3000";
    delete process.env.RENDER;

    const localOpts = getCookieOptions({ secure: false, headers: {} });
    assert.equal(localOpts.httpOnly, true);
    assert.equal(localOpts.secure, false);
    assert.equal(localOpts.sameSite, "lax");
    assert.equal(localOpts.path, "/");

    process.env.NODE_ENV = "production";
    process.env.CLIENT_URL = "https://credifi.vercel.app";

    const prodOpts = getCookieOptions({
      secure: true,
      headers: { "x-forwarded-proto": "https" },
    });
    assert.equal(prodOpts.httpOnly, true);
    assert.equal(prodOpts.secure, true);
    assert.equal(prodOpts.sameSite, "none");
    assert.equal(prodOpts.path, "/");
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.CLIENT_URL = prevClient;
    if (prevRender === undefined) {
      delete process.env.RENDER;
    } else {
      process.env.RENDER = prevRender;
    }
  }
});
