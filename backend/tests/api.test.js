import test, { after, before, describe } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import app from "../app.js";
import User from "../models/User.js";
import Deal from "../models/Deal.js";
import DealDocument from "../models/DealDocument.js";
import { resetAllRateLimiters } from "../middleware/rateLimit.js";

dotenv.config();

let server;
let baseUrl;
let openDealA;
let openDealB;
let draftDeal;
let borrowerLinkedDeal;
let investorCookie;
let borrowerCookie;
let linkedBorrowerCookie;
let adminCookie;

async function request(path, { method = "GET", body, cookie } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }

  const setCookie = response.headers.get("set-cookie");
  return { status: response.status, headers: response.headers, setCookie, body: json };
}

function extractCookieToken(setCookieHeader) {
  if (!setCookieHeader) return "";
  return setCookieHeader.split(";")[0];
}

before(async () => {
  assert.ok(process.env.MONGODB_URI, "MONGODB_URI must be set for integration tests");
  assert.ok(process.env.JWT_SECRET, "JWT_SECRET must be set for integration tests");

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: "CrediFi_test",
  });

  await Promise.all([
    User.deleteMany({}),
    Deal.deleteMany({}),
    DealDocument.deleteMany({}),
  ]);

  const adminPasswordHash = await bcrypt.hash("AdminPass123!", 10);
  const adminUser = await User.create({
    name: "Test Admin",
    email: "admin@credifi.test",
    password: adminPasswordHash,
    role: "admin",
  });

  const borrowerUser = await User.create({
    name: "Linked Borrower",
    email: "linked.borrower@credifi.test",
    password: adminPasswordHash,
    role: "borrower",
  });

  openDealA = await Deal.create({
    dealCode: "TEST-001",
    title: "Austin Multifamily Test Loan",
    borrowerName: "Test Series A LLC",
    assetType: "multifamily",
    location: "Austin, Texas",
    description: "Multifamily bridge opportunity.",
    targetAPY: 11.5,
    durationMonths: 18,
    minimumInvestment: 100,
    targetAmount: 1000000,
    fundedAmount: 750000,
    LTV: 58,
    status: "open",
  });

  openDealB = await Deal.create({
    dealCode: "TEST-002",
    title: "Dallas Commercial Test Loan",
    borrowerName: "Test Series B LLC",
    assetType: "commercial",
    location: "Dallas, Texas",
    description: "Commercial office opportunity.",
    targetAPY: 9.5,
    durationMonths: 24,
    minimumInvestment: 250,
    targetAmount: 2000000,
    fundedAmount: 500000,
    LTV: 62,
    status: "open",
  });

  borrowerLinkedDeal = await Deal.create({
    dealCode: "TEST-003",
    title: "Phoenix Industrial Test Loan",
    borrowerName: "Linked Borrower LLC",
    assetType: "industrial",
    location: "Phoenix, Arizona",
    description: "Industrial warehouse facility.",
    targetAPY: 12.25,
    durationMonths: 12,
    minimumInvestment: 500,
    targetAmount: 500000,
    fundedAmount: 450000,
    LTV: 55,
    status: "open",
    borrowerUser: borrowerUser._id,
  });

  draftDeal = await Deal.create({
    dealCode: "TEST-DRAFT",
    title: "Hidden Draft Deal",
    borrowerName: "Secret Borrower LLC",
    assetType: "residential",
    location: "Miami, Florida",
    description: "Should never appear in public marketplace.",
    targetAPY: 15.0,
    durationMonths: 12,
    minimumInvestment: 1000,
    targetAmount: 1000000,
    fundedAmount: 0,
    LTV: 65,
    status: "draft",
  });

  await DealDocument.create([
    {
      deal: openDealA._id,
      title: "Published Loan Summary",
      category: "loan_summary",
      description: "Public summary metadata.",
      fileName: "summary-demo.pdf",
      fileUrl: "s3://private-bucket/should-never-leak.pdf",
      fileType: "PDF",
      fileSize: 250000,
      visibility: "investors",
      isPublished: true,
      uploadedBy: adminUser._id,
    },
    {
      deal: openDealA._id,
      title: "Unpublished Draft Note",
      category: "legal",
      description: "Internal draft document.",
      fileName: "draft-legal.pdf",
      fileUrl: "s3://private-bucket/draft.pdf",
      fileType: "PDF",
      fileSize: 120000,
      visibility: "investors",
      isPublished: false,
      uploadedBy: adminUser._id,
    },
    {
      deal: openDealA._id,
      title: "Admin Only Underwriting Memo",
      category: "due_diligence",
      description: "Restricted admin memo.",
      fileName: "admin-memo.pdf",
      fileType: "PDF",
      fileSize: 90000,
      visibility: "admin",
      isPublished: true,
      uploadedBy: adminUser._id,
    },
    {
      deal: openDealB._id,
      title: "Deal B Property Report",
      category: "property",
      description: "Belongs strictly to Deal B.",
      fileName: "deal-b-property.pdf",
      fileType: "PDF",
      fileSize: 300000,
      visibility: "investors",
      isPublished: true,
      uploadedBy: adminUser._id,
    },
  ]);

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

after(async () => {
  await Promise.all([
    User.deleteMany({}),
    Deal.deleteMany({}),
    DealDocument.deleteMany({}),
  ]);
  await mongoose.connection.close();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe("Authentication & Security (AUTH-T01..T08, SEC-T01..T03)", () => {
  test("AUTH-T01: Register valid investor creates hashed account and sets HttpOnly cookie", async () => {
    const res = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Jane Investor",
        email: "Jane.Investor@CrediFi.test",
        password: "StrongPassword123",
        role: "investor",
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.email, "jane.investor@credifi.test");
    assert.equal(res.body.user.role, "investor");
    assert.equal(res.body.user.password, undefined);
    assert.match(res.setCookie || "", /HttpOnly/i);
    investorCookie = extractCookieToken(res.setCookie);

    const dbUser = await User.findOne({ email: "jane.investor@credifi.test" }).select("+password");
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, "StrongPassword123");
    assert.ok(dbUser.password.startsWith("$2"));
  });

  test("AUTH-T02: Register duplicate email returns 409 conflict", async () => {
    const res = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Duplicate Jane",
        email: "jane.investor@credifi.test",
        password: "StrongPassword123",
        role: "investor",
      },
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  test("SEC-T01: Rejects admin self-registration and NoSQL operator injection", async () => {
    const adminRes = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Fake Admin",
        email: "fake.admin@credifi.test",
        password: "StrongPassword123",
        role: "admin",
      },
    });
    assert.equal(adminRes.status, 400);

    const injectionRes = await request("/auth/login", {
      method: "POST",
      body: {
        email: { $ne: null },
        password: { $ne: null },
      },
    });
    assert.equal(injectionRes.status, 400);
  });

  test("AUTH-T03 & AUTH-T05: Login sets session cookie and /auth/me restores user", async () => {
    const res = await request("/auth/login", {
      method: "POST",
      body: {
        email: "jane.investor@credifi.test",
        password: "StrongPassword123",
      },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, "investor");
    investorCookie = extractCookieToken(res.setCookie);

    const meRes = await request("/auth/me", { cookie: investorCookie });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, "jane.investor@credifi.test");
    assert.equal(meRes.body.user.password, undefined);

    // Register unlinked borrower & log in admin + linked borrower for later tests
    const borrowerRes = await request("/auth/register", {
      method: "POST",
      body: {
        name: "Other Borrower",
        email: "other.borrower@credifi.test",
        password: "StrongPassword123",
        role: "borrower",
      },
    });
    assert.equal(borrowerRes.status, 201);
    borrowerCookie = extractCookieToken(borrowerRes.setCookie);

    const linkedLogin = await request("/auth/login", {
      method: "POST",
      body: {
        email: "linked.borrower@credifi.test",
        password: "AdminPass123!",
      },
    });
    assert.equal(linkedLogin.status, 200);
    linkedBorrowerCookie = extractCookieToken(linkedLogin.setCookie);

    const adminLogin = await request("/auth/login", {
      method: "POST",
      body: {
        email: "admin@credifi.test",
        password: "AdminPass123!",
      },
    });
    assert.equal(adminLogin.status, 200);
    adminCookie = extractCookieToken(adminLogin.setCookie);
  });

  test("AUTH-T04: Login with invalid credentials returns generic 401", async () => {
    const res1 = await request("/auth/login", {
      method: "POST",
      body: { email: "jane.investor@credifi.test", password: "WrongPassword" },
    });
    const res2 = await request("/auth/login", {
      method: "POST",
      body: { email: "nonexistent@credifi.test", password: "WrongPassword" },
    });
    assert.equal(res1.status, 401);
    assert.equal(res2.status, 401);
    assert.equal(res1.body.message, res2.body.message);
  });

  test("AUTH-T08: Missing or tampered cookie returns 401 on protected endpoint", async () => {
    const noCookie = await request("/auth/me");
    assert.equal(noCookie.status, 401);

    const badCookie = await request("/auth/me", { cookie: "token=tampered.jwt.value" });
    assert.equal(badCookie.status, 401);
  });

  test("AUTH-T06: Logout clears session cookie", async () => {
    const logoutRes = await request("/auth/logout", {
      method: "POST",
      cookie: investorCookie,
    });
    assert.equal(logoutRes.status, 200);
    assert.match(logoutRes.setCookie || "", /token=;/);
  });

  test("AUTH-T07: Role-protected endpoints enforce permissions server-side", async () => {
    const investorOnAdmin = await request("/admin/overview", { cookie: investorCookie });
    assert.equal(investorOnAdmin.status, 403);

    const investorOnBorrower = await request("/borrower/overview", { cookie: investorCookie });
    assert.equal(investorOnBorrower.status, 403);

    const borrowerOnInvestor = await request("/investor/overview", { cookie: borrowerCookie });
    assert.equal(borrowerOnInvestor.status, 403);

    const adminOnAdmin = await request("/admin/overview", { cookie: adminCookie });
    assert.equal(adminOnAdmin.status, 200);
    assert.equal(adminOnAdmin.body.role, "admin");
  });
});

describe("Marketplace & Deal Details (MKT-T01..T06, DEAL-T01..T03)", () => {
  test("MKT-T01: Returns only open published deals (excludes draft)", async () => {
    const res = await request("/deals");
    assert.equal(res.status, 200);
    assert.equal(res.body.deals.length, 3);
    assert.ok(res.body.deals.every((d) => d.status === "open"));
    assert.equal(
      res.body.deals.some((d) => d.dealCode === "TEST-DRAFT"),
      false
    );
  });

  test("MKT-T03, MKT-T04, MKT-T05: Search, filters, and sorting compose deterministically", async () => {
    const searchRes = await request("/deals?q=Austin");
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.deals.length, 1);
    assert.equal(searchRes.body.deals[0].dealCode, "TEST-001");

    const filterRes = await request("/deals?assetType=commercial&minAPY=9");
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.deals.length, 1);
    assert.equal(filterRes.body.deals[0].dealCode, "TEST-002");

    const sortFundingRes = await request("/deals?sort=funding");
    assert.equal(sortFundingRes.status, 200);
    assert.deepEqual(
      sortFundingRes.body.deals.map((d) => d.dealCode),
      ["TEST-003", "TEST-001", "TEST-002"]
    );

    const sortApyHigh = await request("/deals?sort=apy-high");
    assert.deepEqual(
      sortApyHigh.body.deals.map((d) => d.dealCode),
      ["TEST-003", "TEST-001", "TEST-002"]
    );
  });

  test("MKT-T06: Marketplace stats aggregate only eligible open deals", async () => {
    const res = await request("/deals/stats");
    assert.equal(res.status, 200);
    assert.equal(res.body.currency, "USD");
    assert.equal(res.body.stats.totalDeals, 3);
    assert.equal(res.body.stats.totalTargetFunding, 3500000);
    assert.equal(res.body.stats.totalFunded, 1700000);
  });

  test("DEAL-T01 & DEAL-T02: Deal detail returns open deal and safely rejects invalid/draft IDs", async () => {
    const validRes = await request(`/deals/${openDealA._id}`);
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.deal.dealCode, "TEST-001");

    const draftRes = await request(`/deals/${draftDeal._id}`);
    assert.equal(draftRes.status, 404);

    const badIdRes = await request("/deals/not-a-valid-id");
    assert.equal(badIdRes.status, 400);
    assert.equal(badIdRes.body.stack, undefined);
  });
});

describe("Data Room & Security (VDR-T01..T06, SEC-T02..T03)", () => {
  test("VDR-T04: Unauthenticated user cannot access data room documents", async () => {
    const res = await request(`/documents/${openDealA._id}`);
    assert.equal(res.status, 401);
  });

  test("VDR-T01, VDR-T02, VDR-T03, VDR-T06: Investor receives only published, deal-scoped metadata without fileUrl", async () => {
    const res = await request(`/documents/${openDealA._id}`, {
      cookie: investorCookie,
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.documents.length, 1);

    const doc = res.body.documents[0];
    assert.equal(doc.title, "Published Loan Summary");
    assert.equal(String(doc.deal), String(openDealA._id));
    assert.equal(doc.isPlaceholder, true);
    assert.equal(doc.downloadAvailable, false);
    assert.equal(doc.fileUrl, undefined);
  });

  test("VDR-T05: Unrelated borrower is denied; linked borrower can access only their deal", async () => {
    const deniedRes = await request(`/documents/${openDealA._id}`, {
      cookie: borrowerCookie,
    });
    assert.equal(deniedRes.status, 403);

    const linkedDeniedOther = await request(`/documents/${openDealA._id}`, {
      cookie: linkedBorrowerCookie,
    });
    assert.equal(linkedDeniedOther.status, 403);

    const linkedAllowed = await request(`/documents/${borrowerLinkedDeal._id}`, {
      cookie: linkedBorrowerCookie,
    });
    assert.equal(linkedAllowed.status, 200);
  });

  test("SEC-T02 & SEC-T03: Malformed IDs never leak stack traces and auth rate limiting triggers 429", async () => {
    const badDocRes = await request("/documents/bad-id", { cookie: investorCookie });
    assert.equal(badDocRes.status, 400);
    assert.equal(badDocRes.body.stack, undefined);

    resetAllRateLimiters();
    // Default AUTH_RATE_LIMIT_MAX is 30; trigger 31st request to verify 429
    let lastStatus = 200;
    for (let i = 0; i < 31; i += 1) {
      const r = await request("/auth/login", {
        method: "POST",
        body: { email: "nobody@credifi.test", password: "wrongpassword" },
      });
      lastStatus = r.status;
    }
    assert.equal(lastStatus, 429);
    resetAllRateLimiters();
  });
});
