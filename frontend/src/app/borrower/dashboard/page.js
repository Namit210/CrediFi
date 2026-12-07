"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import {
  calculateFundingProgress,
  formatAssetType,
  formatCurrency,
} from "@/lib/formatters";

const STATUS_CHIP = {
  pending_review: "bg-[#fef7e0] text-[#b06000]",
  draft: "bg-[#f1f3f4] text-[#444746]",
  open: "bg-[#e6f4ea] text-[#137333]",
  funded: "bg-[#d3e3fd] text-[#041e49]",
  closed: "bg-[#f1f3f4] text-[#5f6368]",
  declined: "bg-[#fce8e6] text-[#c5221f]",
};

const INITIAL_DEAL_FORM = {
  title: "",
  borrowerName: "",
  assetType: "multifamily",
  location: "",
  description: "",
  targetAPY: "11.0",
  durationMonths: "18",
  minimumInvestment: "250",
  targetAmount: "500000",
  LTV: "60",
};

const INITIAL_DOC_FORM = {
  title: "",
  category: "loan_summary",
  description: "",
  fileName: "",
  fileType: "PDF",
  fileSize: "250000",
};

export default function BorrowerDashboard() {
  const { user } = useAuth();

  const [overview, setOverview] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");

  const [dealForm, setDealForm] = useState(INITIAL_DEAL_FORM);
  const [submittingDeal, setSubmittingDeal] = useState(false);
  const [dealFeedback, setDealFeedback] = useState({ type: "", message: "" });

  const [docDealId, setDocDealId] = useState(null);
  const [docForm, setDocForm] = useState(INITIAL_DOC_FORM);
  const [submittingDoc, setSubmittingDoc] = useState(false);
  const [docFeedback, setDocFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!user || user.role !== "borrower") return;
    let active = true;

    apiFetch("/borrower/overview")
      .then((data) => {
        if (!active) return;
        setOverview(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load borrower overview");
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [user, reloadKey]);

  function handleDealChange(e) {
    const { name, value } = e.target;
    setDealForm((prev) => ({ ...prev, [name]: value }));
    if (dealFeedback.message) setDealFeedback({ type: "", message: "" });
  }

  async function handleDealSubmit(e) {
    e.preventDefault();
    setSubmittingDeal(true);
    setDealFeedback({ type: "", message: "" });

    try {
      const payload = {
        ...dealForm,
        borrowerName: dealForm.borrowerName.trim() || user?.name || "Borrower Entity",
      };
      const res = await apiFetch("/borrower/deals", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setDealFeedback({
        type: "success",
        message: `Deal ${res.deal.dealCode} submitted for Admin approval.`,
      });
      setDealForm(INITIAL_DEAL_FORM);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setDealFeedback({
        type: "error",
        message: err.message || "Could not submit deal",
      });
    } finally {
      setSubmittingDeal(false);
    }
  }

  async function handleDocSubmit(e) {
    e.preventDefault();
    if (!docDealId) return;
    setSubmittingDoc(true);
    setDocFeedback({ type: "", message: "" });

    try {
      await apiFetch(`/borrower/deals/${docDealId}/documents`, {
        method: "POST",
        body: JSON.stringify(docForm),
      });
      setDocFeedback({
        type: "success",
        message: "Sample document metadata added to this deal's Data Room.",
      });
      setDocForm(INITIAL_DOC_FORM);
    } catch (err) {
      setDocFeedback({
        type: "error",
        message: err.message || "Failed to add document metadata",
      });
    } finally {
      setSubmittingDoc(false);
    }
  }

  const deals = overview?.deals ?? [];

  return (
    <ProtectedRoute role="borrower">
      <main className="flex-1 bg-[#f8f9fa] px-6 py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-3xl font-semibold text-[#1f1f1f]">
                Borrower Portal
              </h1>
              <span className="rounded-full bg-[#fef7e0] px-3 py-0.5 text-xs font-medium text-[#b06000]">
                Demo
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#444746]">
              {user?.name ?? "Borrower"} • {user?.email}
            </p>
          </div>

          {overview?.notice && (
            <div
              role="note"
              className="rounded-2xl border border-[#e0e3e7] bg-[#f1f4f9] px-4 py-3 text-sm text-[#444746]"
            >
              {overview.notice}
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-[#f6aea9] bg-[#fce8e6] p-4 text-sm text-[#c5221f]"
            >
              {error}
            </p>
          )}

          <section
            aria-label="Borrower summary metrics"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">Submitted Deals</p>
              <p className="mt-2 text-3xl font-semibold text-[#1f1f1f]">
                {overview?.summary?.associatedFacilities ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">Pending Review</p>
              <p className="mt-2 text-3xl font-semibold text-[#b06000]">
                {overview?.summary?.pendingDeals ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">Live Open Deals</p>
              <p className="mt-2 text-3xl font-semibold text-[#137333]">
                {overview?.summary?.openDeals ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">
                Simulated Raised
              </p>
              <p className="mt-2 text-3xl font-semibold text-[#1f1f1f]">
                {formatCurrency(overview?.summary?.totalRaised ?? 0)}
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-[#e0e3e7] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#1f1f1f]">
              Post a New Financing Deal
            </h2>
            <p className="mt-1 text-sm text-[#444746]">
              Submit a deal proposal for Admin review and Marketplace publishing.
            </p>

            <form
              onSubmit={handleDealSubmit}
              className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              aria-label="Post a new deal form"
            >
              <div className="sm:col-span-2">
                <label
                  htmlFor="deal-title"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Deal Title *
                </label>
                <input
                  id="deal-title"
                  name="title"
                  type="text"
                  required
                  minLength={4}
                  value={dealForm.title}
                  onChange={handleDealChange}
                  placeholder="e.g. Seattle Mixed-Use Bridge Facility"
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-borrower-name"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Borrowing Entity Name
                </label>
                <input
                  id="deal-borrower-name"
                  name="borrowerName"
                  type="text"
                  value={dealForm.borrowerName}
                  onChange={handleDealChange}
                  placeholder={user?.name || "Entity LLC"}
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-asset-type"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Asset Class *
                </label>
                <select
                  id="deal-asset-type"
                  name="assetType"
                  value={dealForm.assetType}
                  onChange={handleDealChange}
                  className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                >
                  <option value="multifamily">Multifamily</option>
                  <option value="commercial">Commercial</option>
                  <option value="residential">Residential</option>
                  <option value="industrial">Industrial</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="deal-location"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Property Location *
                </label>
                <input
                  id="deal-location"
                  name="location"
                  type="text"
                  required
                  value={dealForm.location}
                  onChange={handleDealChange}
                  placeholder="e.g. Seattle, Washington, USA"
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-apy"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Target APY (%) *
                </label>
                <input
                  id="deal-apy"
                  name="targetAPY"
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="50"
                  required
                  value={dealForm.targetAPY}
                  onChange={handleDealChange}
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-duration"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Term (Months) *
                </label>
                <input
                  id="deal-duration"
                  name="durationMonths"
                  type="number"
                  min="1"
                  max="360"
                  required
                  value={dealForm.durationMonths}
                  onChange={handleDealChange}
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-target"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Target Raise (USD) *
                </label>
                <input
                  id="deal-target"
                  name="targetAmount"
                  type="number"
                  min="100"
                  required
                  value={dealForm.targetAmount}
                  onChange={handleDealChange}
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-min"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Min Allocation (USD) *
                </label>
                <input
                  id="deal-min"
                  name="minimumInvestment"
                  type="number"
                  min="1"
                  required
                  value={dealForm.minimumInvestment}
                  onChange={handleDealChange}
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div>
                <label
                  htmlFor="deal-ltv"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  LTV (%) *
                </label>
                <input
                  id="deal-ltv"
                  name="LTV"
                  type="number"
                  step="0.1"
                  min="1"
                  max="100"
                  required
                  value={dealForm.LTV}
                  onChange={handleDealChange}
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="deal-description"
                  className="mb-1.5 block text-xs font-medium text-[#444746]"
                >
                  Summary & Collateral Description
                </label>
                <textarea
                  id="deal-description"
                  name="description"
                  rows={3}
                  value={dealForm.description}
                  onChange={handleDealChange}
                  placeholder="Describe the property, use of proceeds, and collateral structure."
                  className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
                />
              </div>

              {dealFeedback.message && (
                <div
                  role={dealFeedback.type === "error" ? "alert" : "status"}
                  className={`sm:col-span-2 lg:col-span-3 rounded-2xl border px-4 py-3 text-sm ${
                    dealFeedback.type === "error"
                      ? "border-[#f6aea9] bg-[#fce8e6] text-[#c5221f]"
                      : "border-[#ceead6] bg-[#e6f4ea] text-[#137333]"
                  }`}
                >
                  {dealFeedback.message}
                </div>
              )}

              <div className="sm:col-span-2 lg:col-span-3">
                <button
                  type="submit"
                  disabled={submittingDeal}
                  className="rounded-full bg-[#0b57d0] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0842a0] disabled:opacity-50"
                >
                  {submittingDeal ? "Submitting..." : "Submit Deal for Review"}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-[#e0e3e7] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#1f1f1f]">My Posted Deals</h2>

            {loadingData ? (
              <p className="mt-4 text-sm text-[#5f6368]">Loading your deals...</p>
            ) : deals.length === 0 ? (
              <p className="mt-4 text-sm text-[#444746]">
                You haven&apos;t posted any deals yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {deals.map((deal) => {
                  const progress = calculateFundingProgress(
                    deal.fundedAmount,
                    deal.targetAmount
                  );
                  return (
                    <article
                      key={deal._id}
                      className="rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-medium text-[#0b57d0]">
                              {deal.dealCode}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                STATUS_CHIP[deal.status] || "bg-[#f1f3f4] text-[#444746]"
                              }`}
                            >
                              {deal.status.replace("_", " ")}
                            </span>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs text-[#444746]">
                              {formatAssetType(deal.assetType)}
                            </span>
                          </div>
                          <h3 className="mt-2 text-lg font-semibold text-[#1f1f1f]">
                            {deal.title}
                          </h3>
                          <p className="text-xs text-[#444746]">
                            {deal.location} • {deal.targetAPY}% Target APY •{" "}
                            {deal.durationMonths} mo • {deal.LTV}% LTV
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDocDealId((curr) =>
                                curr === deal._id ? null : deal._id
                              );
                              setDocFeedback({ type: "", message: "" });
                            }}
                            className="rounded-full border border-[#dadce0] bg-white px-4 py-1.5 text-xs font-medium text-[#444746] hover:bg-[#f1f4f9]"
                          >
                            {docDealId === deal._id
                              ? "Close Doc Form"
                              : "+ Add Sample Doc"}
                          </button>

                          <Link
                            href={`/marketplace/${deal._id}/data-room`}
                            className="rounded-full border border-[#dadce0] bg-white px-4 py-1.5 text-xs font-medium text-[#0b57d0] hover:bg-[#f1f4f9]"
                          >
                            Data Room
                          </Link>

                          {deal.status === "open" && (
                            <Link
                              href={`/marketplace/${deal._id}`}
                              className="rounded-full bg-[#0b57d0] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0842a0]"
                            >
                              View Live
                            </Link>
                          )}
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-[#444746]">
                          <span>
                            Simulated Funding: {formatCurrency(deal.fundedAmount)} /{" "}
                            {formatCurrency(deal.targetAmount)}
                          </span>
                          <span className="font-medium">{progress.toFixed(0)}%</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#e0e3e7]">
                          <div
                            className="h-full rounded-full bg-[#0b57d0]"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      {docDealId === deal._id && (
                        <form
                          onSubmit={handleDocSubmit}
                          className="mt-5 grid gap-3 rounded-2xl border border-[#e0e3e7] bg-white p-4 sm:grid-cols-2"
                        >
                          <h4 className="sm:col-span-2 text-sm font-medium text-[#1f1f1f]">
                            Attach Placeholder Document Metadata
                          </h4>

                          <div>
                            <label
                              htmlFor="borrower-doc-title"
                              className="mb-1 block text-xs font-medium text-[#444746]"
                            >
                              Title *
                            </label>
                            <input
                              id="borrower-doc-title"
                              type="text"
                              required
                              value={docForm.title}
                              onChange={(e) =>
                                setDocForm((p) => ({ ...p, title: e.target.value }))
                              }
                              className="w-full rounded-xl border border-[#dadce0] px-3 py-2 text-sm"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="borrower-doc-category"
                              className="mb-1 block text-xs font-medium text-[#444746]"
                            >
                              Category *
                            </label>
                            <select
                              id="borrower-doc-category"
                              value={docForm.category}
                              onChange={(e) =>
                                setDocForm((p) => ({ ...p, category: e.target.value }))
                              }
                              className="w-full rounded-xl border border-[#dadce0] bg-white px-3 py-2 text-sm"
                            >
                              <option value="loan_summary">Loan Summary</option>
                              <option value="property">Property</option>
                              <option value="financial">Financial</option>
                              <option value="legal">Legal</option>
                              <option value="due_diligence">Due Diligence</option>
                              <option value="other">Other</option>
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="borrower-doc-filename"
                              className="mb-1 block text-xs font-medium text-[#444746]"
                            >
                              Placeholder Filename *
                            </label>
                            <input
                              id="borrower-doc-filename"
                              type="text"
                              required
                              value={docForm.fileName}
                              onChange={(e) =>
                                setDocForm((p) => ({ ...p, fileName: e.target.value }))
                              }
                              placeholder="e.g. appraisal-demo.pdf"
                              className="w-full rounded-xl border border-[#dadce0] px-3 py-2 text-sm"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="borrower-doc-desc"
                              className="mb-1 block text-xs font-medium text-[#444746]"
                            >
                              Short Description
                            </label>
                            <input
                              id="borrower-doc-desc"
                              type="text"
                              value={docForm.description}
                              onChange={(e) =>
                                setDocForm((p) => ({
                                  ...p,
                                  description: e.target.value,
                                }))
                              }
                              className="w-full rounded-xl border border-[#dadce0] px-3 py-2 text-sm"
                            />
                          </div>

                          {docFeedback.message && (
                            <p
                              role={docFeedback.type === "error" ? "alert" : "status"}
                              className={`sm:col-span-2 rounded-xl p-2.5 text-xs ${
                                docFeedback.type === "error"
                                  ? "bg-[#fce8e6] text-[#c5221f]"
                                  : "bg-[#e6f4ea] text-[#137333]"
                              }`}
                            >
                              {docFeedback.message}
                            </p>
                          )}

                          <div className="sm:col-span-2">
                            <button
                              type="submit"
                              disabled={submittingDoc}
                              className="rounded-full bg-[#0b57d0] px-5 py-2 text-xs font-medium text-white hover:bg-[#0842a0] disabled:opacity-50"
                            >
                              {submittingDoc ? "Saving..." : "Save Metadata"}
                            </button>
                          </div>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
