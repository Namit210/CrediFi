"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  calculateFundingProgress,
  formatAssetType,
  formatCurrency,
} from "@/lib/formatters";

function MarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [statsMeta, setStatsMeta] = useState({ currency: "USD", asOf: "" });
  const [reloadKey, setReloadKey] = useState(0);

  // Initialize from URL query parameters so back navigation preserves context (DEAL-006)
  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const [assetType, setAssetType] = useState(() => searchParams.get("assetType") || "all");
  const [minAPY, setMinAPY] = useState(() => searchParams.get("minAPY") || "all");
  const [sortBy, setSortBy] = useState(() => searchParams.get("sort") || "newest");

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch("/deals"), apiFetch("/deals/stats")])
      .then(([dealsData, statsData]) => {
        if (!active) return;
        setDeals(dealsData.deals ?? []);
        setStats(statsData.stats ?? null);
        setStatsMeta({
          currency: statsData.currency || "USD",
          asOf: statsData.asOf || "",
        });
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load marketplace data");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  }

  // Keep URL query string synced with active filters for shareable & restorable context
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (assetType !== "all") params.set("assetType", assetType);
    if (minAPY !== "all") params.set("minAPY", minAPY);
    if (sortBy !== "newest") params.set("sort", sortBy);

    const queryString = params.toString();
    const targetUrl = queryString ? `/marketplace?${queryString}` : "/marketplace";
    router.replace(targetUrl, { scroll: false });
  }, [search, assetType, minAPY, sortBy, router]);

  const filteredDeals = useMemo(() => {
    let result = [...deals];

    if (search.trim()) {
      const term = search.toLowerCase().trim();
      result = result.filter((deal) =>
        [deal.title, deal.location, deal.dealCode, deal.borrowerName].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(term)
        )
      );
    }

    if (assetType !== "all") {
      result = result.filter((deal) => deal.assetType === assetType);
    }

    if (minAPY !== "all") {
      result = result.filter((deal) => Number(deal.targetAPY) >= Number(minAPY));
    }

    if (sortBy === "apy-high") {
      result.sort((a, b) => Number(b.targetAPY) - Number(a.targetAPY) || String(b._id).localeCompare(String(a._id)));
    } else if (sortBy === "apy-low") {
      result.sort((a, b) => Number(a.targetAPY) - Number(b.targetAPY) || String(b._id).localeCompare(String(a._id)));
    } else if (sortBy === "funding") {
      result.sort((a, b) => {
        const progressA = calculateFundingProgress(a.fundedAmount, a.targetAmount);
        const progressB = calculateFundingProgress(b.fundedAmount, b.targetAmount);
        return progressB - progressA || String(b._id).localeCompare(String(a._id));
      });
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt) ||
          String(b._id).localeCompare(String(a._id))
      );
    }

    return result;
  }, [deals, search, assetType, minAPY, sortBy]);

  function resetFilters() {
    setSearch("");
    setAssetType("all");
    setMinAPY("all");
    setSortBy("newest");
  }

  const returnQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (assetType !== "all") params.set("assetType", assetType);
    if (minAPY !== "all") params.set("minAPY", minAPY);
    if (sortBy !== "newest") params.set("sort", sortBy);
    return params.toString();
  }, [search, assetType, minAPY, sortBy]);

  if (loading) {
    return (
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold text-slate-900">Investment Marketplace</h1>
          <p className="mt-2 text-sm text-slate-600" role="status" aria-live="polite">
            Loading investment opportunities...
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
            ))}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Unable to Load Marketplace
          </h1>
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Retry
            </button>
            <Link
              href="/"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Return Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Investment Marketplace
            </h1>
            <p className="mt-2 text-slate-600">
              Discover illustrative private credit and commercial real estate lending opportunities.
            </p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
            Synthetic Demo Data ({statsMeta.currency})
          </span>
        </div>

        {/* Marketplace Statistics */}
        {stats && (
          <section
            aria-label="Marketplace aggregate metrics"
            className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Open Deals</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.totalDeals}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Target Funding</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCurrency(stats.totalTargetFunding, statsMeta.currency)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Funded</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCurrency(stats.totalFunded, statsMeta.currency)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Average Target APY</p>
              <p className="mt-2 text-2xl font-bold text-emerald-700">
                {stats.averageAPY}%
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Average LTV</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.averageLTV}%
              </p>
            </div>
          </section>
        )}

        {/* Search and Filters */}
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Find Investment Opportunities
          </h2>

          <search>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <label
                  htmlFor="marketplace-search"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Search
                </label>
                <input
                  id="marketplace-search"
                  name="q"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Title, location, code, borrower..."
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="marketplace-asset-type"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Asset Type
                </label>
                <select
                  id="marketplace-asset-type"
                  name="assetType"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                >
                  <option value="all">All Asset Types</option>
                  <option value="multifamily">Multifamily</option>
                  <option value="commercial">Commercial</option>
                  <option value="residential">Residential</option>
                  <option value="industrial">Industrial</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="marketplace-min-apy"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Minimum Target APY
                </label>
                <select
                  id="marketplace-min-apy"
                  name="minAPY"
                  value={minAPY}
                  onChange={(e) => setMinAPY(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                >
                  <option value="all">Any APY</option>
                  <option value="8">8% or higher</option>
                  <option value="10">10% or higher</option>
                  <option value="11">11% or higher</option>
                  <option value="12">12% or higher</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="marketplace-sort"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Sort By
                </label>
                <select
                  id="marketplace-sort"
                  name="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                >
                  <option value="newest">Newest First</option>
                  <option value="apy-high">Highest APY</option>
                  <option value="apy-low">Lowest APY</option>
                  <option value="funding">Most Funded</option>
                </select>
              </div>
            </form>
          </search>

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Reset Filters
            </button>
          </div>
        </section>

        {/* Results */}
        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            Available Opportunities
          </h2>

          <span role="status" aria-live="polite" className="text-sm text-slate-600">
            {filteredDeals.length} of {deals.length} deals
          </span>
        </div>

        {deals.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h3 className="font-semibold text-slate-900">
              No open opportunities available
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Published open deals will appear here once added to the database.
            </p>
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h3 className="font-semibold text-slate-900">
              No matching opportunities found
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Try changing your search term or clearing active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDeals.map((deal) => {
              const progress = calculateFundingProgress(
                deal.fundedAmount,
                deal.targetAmount
              );
              const detailHref = returnQuery
                ? `/marketplace/${deal._id}?returnTo=${encodeURIComponent(`/marketplace?${returnQuery}`)}`
                : `/marketplace/${deal._id}`;

              return (
                <article
                  key={deal._id}
                  className="deal-card flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-blue-700">
                      {deal.dealCode}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {formatAssetType(deal.assetType)}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-800">
                        {deal.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-slate-900">
                    <Link href={detailHref} className="card-link hover:text-blue-700">
                      {deal.title}
                    </Link>
                  </h3>

                  <p className="mt-1.5 text-sm text-slate-500">
                    {deal.location}
                  </p>

                  {deal.description && (
                    <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                      {deal.description}
                    </p>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        Target APY (Illustrative)
                      </p>
                      <p className="text-xl font-bold text-emerald-700">
                        {deal.targetAPY}%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Term</p>
                      <p className="font-semibold text-slate-900">
                        {deal.durationMonths} months
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Minimum</p>
                      <p className="font-semibold text-slate-900">
                        {formatCurrency(deal.minimumInvestment)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">LTV</p>
                      <p className="font-semibold text-slate-900">{deal.LTV}%</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Funding Progress</span>
                      <span className="font-medium text-slate-900">
                        {progress.toFixed(0)}%
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-700"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                      <span>{formatCurrency(deal.fundedAmount)} funded</span>
                      <span>{formatCurrency(deal.targetAmount)} target</span>
                    </div>
                  </div>

                  <p className="mt-auto border-t border-slate-100 pt-4 text-sm text-slate-600">
                    Borrower: {deal.borrowerName}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-10 text-xs text-slate-500">
          Demo data only. Target APY is illustrative and not guaranteed. No actual
          investments are offered or processed.
        </p>
      </div>
    </main>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-slate-50 px-6 py-10">
          <div className="mx-auto max-w-7xl text-sm text-slate-600">
            Loading marketplace...
          </div>
        </main>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}
