"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  calculateFundingProgress,
  formatAssetType,
  formatCurrency,
} from "@/lib/formatters";

function DealDetailsContent() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const rawReturnTo = searchParams.get("returnTo");
  const backHref =
    rawReturnTo && rawReturnTo.startsWith("/marketplace")
      ? rawReturnTo
      : "/marketplace";

  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  // Simulated investment state
  const [investAmount, setInvestAmount] = useState("");
  const [investNote, setInvestNote] = useState("");
  const [investing, setInvesting] = useState(false);
  const [investFeedback, setInvestFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!id) return;
    let active = true;
    apiFetch(`/deals/${id}`)
      .then((data) => {
        if (!active) return;
        setDeal(data.deal);
        setInvestAmount(String(data.deal?.minimumInvestment || 100));
        setError("");
        setErrorStatus(0);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load deal details");
        setErrorStatus(err.status || 500);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError("");
    setErrorStatus(0);
    setReloadKey((k) => k + 1);
  }

  async function handleSimulateInvest(e) {
    e.preventDefault();
    if (!deal) return;

    setInvesting(true);
    setInvestFeedback({ type: "", message: "" });

    try {
      const res = await apiFetch("/investor/investments", {
        method: "POST",
        body: JSON.stringify({
          dealId: deal._id,
          amount: Number(investAmount),
          note: investNote,
        }),
      });

      setDeal((prev) =>
        prev
          ? {
              ...prev,
              fundedAmount: res.deal.fundedAmount,
              status: res.deal.status,
            }
          : prev
      );
      setInvestNote("");
      setInvestFeedback({
        type: "success",
        message: `Simulated allocation of ${formatCurrency(
          res.investment.amount
        )} recorded! Updated funding: ${formatCurrency(
          res.deal.fundedAmount
        )} of ${formatCurrency(res.deal.targetAmount)}.`,
      });
    } catch (err) {
      setInvestFeedback({
        type: "error",
        message: err.message || "Simulated allocation failed",
      });
    } finally {
      setInvesting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-5xl space-y-6">
          <p role="status" aria-live="polite" className="text-sm text-slate-600">
            Loading deal details...
          </p>
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </main>
    );
  }

  if (error || !deal) {
    const isNotFound = errorStatus === 404 || errorStatus === 400 || !deal;
    return (
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            {isNotFound && errorStatus !== 0 && errorStatus < 500
              ? "Deal Not Found"
              : "Unable to Load Deal"}
          </h1>
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error || "The requested deal could not be found or is unavailable."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={backHref}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Back to Marketplace
            </Link>
            {(errorStatus === 0 || errorStatus >= 500) && (
              <button
                type="button"
                onClick={handleRetry}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Retry
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  const progress = calculateFundingProgress(deal.fundedAmount, deal.targetAmount);
  const remainingCapacity = Math.max(0, deal.targetAmount - deal.fundedAmount);

  return (
    <main className="flex-1 bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={backHref}
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            ← Back to Marketplace
          </Link>

          <Link
            href={`/marketplace/${deal._id}/data-room`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Open Deal Data Room →
          </Link>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-blue-700">{deal.dealCode}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {formatAssetType(deal.assetType)}
              </span>
            </div>

            <span className="rounded-full bg-emerald-100 px-4 py-1 text-sm font-medium capitalize text-emerald-800">
              {deal.status}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold text-slate-900">{deal.title}</h1>
          <p className="mt-2 text-slate-600">{deal.location}</p>
          <p className="mt-6 leading-7 text-slate-700">{deal.description}</p>

          {/* Financial Terms */}
          <section aria-label="Deal financial terms" className="mt-10">
            <h2 className="text-lg font-bold text-slate-900">Key Terms & Metrics</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">
                  Target APY (Illustrative)
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  {deal.targetAPY}%
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Stated annualized target yield; illustrative and not guaranteed.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">Loan Term</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {deal.durationMonths} months
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Scheduled duration from origination to maturity.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">
                  Minimum Allocation
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatCurrency(deal.minimumInvestment)}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Minimum illustrative participation ticket (USD).
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">
                  Loan-to-Value (LTV)
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {deal.LTV}%
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Loan principal divided by underlying collateral valuation.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">Target Raise</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatCurrency(deal.targetAmount)}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Total target facility size in USD.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">Funded Amount</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatCurrency(deal.fundedAmount)}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Illustrative committed amount to date (USD).
                </p>
              </div>
            </div>
          </section>

          <section aria-label="Funding progress" className="mt-10">
            <div className="flex justify-between">
              <h2 className="font-semibold text-slate-900">Funding Progress</h2>
              <span className="font-semibold text-slate-900">
                {progress.toFixed(0)}%
              </span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-700"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between text-sm text-slate-600">
              <span>{formatCurrency(deal.fundedAmount)} funded</span>
              <span>{formatCurrency(deal.targetAmount)} target</span>
            </div>
          </section>

          {/* Simulated Demo Allocation Widget */}
          <section
            aria-label="Simulated demo investment"
            className="mt-10 rounded-xl border border-emerald-200 bg-emerald-50/60 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Simulated Demo Allocation
              </h2>
              <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-950">
                Fake / Demo Only — No Real Funds
              </span>
            </div>

            {deal.status !== "open" || remainingCapacity <= 0 ? (
              <p className="mt-3 text-sm text-slate-700">
                This deal is currently <strong>{deal.status}</strong> and has reached
                its funding target. No additional simulated allocations can be placed.
              </p>
            ) : !user ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-slate-700">
                  Sign in with an Investor account to place a simulated allocation (min{" "}
                  {formatCurrency(deal.minimumInvestment)}, remaining{" "}
                  {formatCurrency(remainingCapacity)}).
                </p>
                <Link
                  href="/login"
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Sign In as Investor
                </Link>
              </div>
            ) : user.role !== "investor" ? (
              <p className="mt-3 text-sm text-slate-700">
                You are signed in as a <strong>{user.role}</strong>. Switch to an{" "}
                <strong>Investor</strong> account to run simulated allocations.
              </p>
            ) : (
              <form onSubmit={handleSimulateInvest} className="mt-4 space-y-4">
                <p className="text-sm text-slate-700">
                  Remaining demo capacity:{" "}
                  <strong>{formatCurrency(remainingCapacity)}</strong> • Minimum
                  ticket: <strong>{formatCurrency(deal.minimumInvestment)}</strong>
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="sim-invest-amount"
                      className="mb-1.5 block text-sm font-medium text-slate-800"
                    >
                      Simulated Allocation Amount (USD)
                    </label>
                    <input
                      id="sim-invest-amount"
                      type="number"
                      min={deal.minimumInvestment}
                      max={remainingCapacity}
                      step="1"
                      required
                      value={investAmount}
                      onChange={(e) => setInvestAmount(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sim-invest-note"
                      className="mb-1.5 block text-sm font-medium text-slate-800"
                    >
                      Optional Note
                    </label>
                    <input
                      id="sim-invest-note"
                      type="text"
                      maxLength={200}
                      value={investNote}
                      onChange={(e) => setInvestNote(e.target.value)}
                      placeholder="e.g. Demo portfolio test"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    deal.minimumInvestment,
                    Math.min(5000, remainingCapacity),
                    Math.min(25000, remainingCapacity),
                  ]
                    .filter((v, idx, arr) => v >= deal.minimumInvestment && arr.indexOf(v) === idx)
                    .map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setInvestAmount(String(preset))}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        {formatCurrency(preset)}
                      </button>
                    ))}
                </div>

                {investFeedback.message && (
                  <div
                    role={investFeedback.type === "error" ? "alert" : "status"}
                    className={`rounded-lg border p-3 text-sm ${
                      investFeedback.type === "error"
                        ? "border-red-200 bg-red-50 text-red-800"
                        : "border-emerald-300 bg-white text-emerald-900"
                    }`}
                  >
                    {investFeedback.message}{" "}
                    {investFeedback.type === "success" && (
                      <Link
                        href="/investor/dashboard"
                        className="font-semibold text-blue-700 underline"
                      >
                        View in Portfolio →
                      </Link>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={investing}
                  className="rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {investing ? "Recording..." : "Simulate Investment (Demo)"}
                </button>
              </form>
            )}
          </section>

          <section aria-label="Asset and borrower summary" className="mt-10 border-t border-slate-200 pt-6">
            <h2 className="text-lg font-bold text-slate-900">
              Borrower & Collateral Overview
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Borrower Entity (Display)
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {deal.borrowerName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Asset Class
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {formatAssetType(deal.assetType)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase text-slate-500">
                  Location
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {deal.location}
                </dd>
              </div>
            </dl>
          </section>

          {/* Diligence / Data Room CTA */}
          <section
            aria-label="Due diligence data room"
            className="mt-10 rounded-xl border border-blue-200 bg-blue-50/70 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Deal Data Room & Diligence Metadata
                </h2>
                <p className="mt-1 text-sm text-slate-700">
                  Inspect published loan summary, property, financial, and due-diligence
                  document metadata. Requires an authenticated Investor, Admin, or
                  associated Borrower account.
                </p>
              </div>
              <Link
                href={`/marketplace/${deal._id}/data-room`}
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                View Data Room
              </Link>
            </div>
          </section>

          {/* Risk & MVP Boundary Disclosures */}
          <section
            aria-label="Risk disclosures"
            className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950"
          >
            <h2 className="text-sm font-bold text-amber-950">
              Important Disclosures & Prototype Boundary
            </h2>
            <p className="mt-2">
              Demonstration data only. Target APY, LTV, and simulated allocation figures
              are synthetic and illustrative; they do not guarantee future returns or
              represent a live securities offering. No real funds, payments, or custody
              transfers occur in this prototype.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}

export default function DealDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-slate-50 px-6 py-10">
          <div className="mx-auto max-w-5xl text-sm text-slate-600">
            Loading deal details...
          </div>
        </main>
      }
    >
      <DealDetailsContent />
    </Suspense>
  );
}
