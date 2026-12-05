"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatAssetType } from "@/lib/formatters";

export default function DataRoomDirectoryPage() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch("/deals")
      .then((data) => {
        if (!active) return;
        setDeals(data.deals ?? []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load deals for data room directory");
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

  return (
    <main className="flex-1 bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Deal Data Rooms
            </h1>
            <p className="mt-2 text-slate-600">
              Select an open deal below to inspect its published diligence document
              metadata.
            </p>
          </div>

          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
            Investor/Admin Sign-In Required for Document Metadata
          </span>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-red-200 bg-white p-6"
          >
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : deals.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="font-semibold text-slate-900">No open deals found</h2>
            <p className="mt-2 text-sm text-slate-600">
              Data rooms will appear once open deals are published.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {deals.map((deal) => (
              <article
                key={deal._id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-blue-700">
                    {deal.dealCode}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {formatAssetType(deal.assetType)}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {deal.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{deal.location}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Borrower: {deal.borrowerName}
                </p>

                <div className="mt-auto flex flex-wrap gap-3 pt-6">
                  <Link
                    href={`/marketplace/${deal._id}/data-room`}
                    className="flex-1 rounded-lg bg-blue-700 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Open Data Room
                  </Link>
                  <Link
                    href={`/marketplace/${deal._id}`}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Deal Info
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
