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
    <main className="flex-1 bg-[#faf9fd]">
      <section className="bg-[radial-gradient(ellipse_at_top,_#e7dcff_0%,_#f5f1ff_45%,_#faf9fd_90%)] px-6 pb-8 pt-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-[#f2ecff] px-3 py-1 text-xs font-medium text-[#5e3bee]">
                Virtual Data Room
              </span>
              <h1 className="mt-3 text-3xl font-semibold text-[#141416] sm:text-4xl">
                Deal Data Rooms
              </h1>
              <p className="mt-2 text-sm text-[#5c5f66] sm:text-base">
                Select an open deal below to inspect its published diligence document
                metadata.
              </p>
            </div>

            <span className="rounded-full border border-[#e6e0f8] bg-white/80 px-3.5 py-1 text-xs font-medium text-[#5c5f66]">
              Sign-In Required for Document Metadata
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 pb-14 pt-2">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-48 animate-pulse rounded-3xl border border-[#ececf1] bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-3xl border border-[#f6aea9] bg-white p-6"
          >
            <p className="text-sm text-[#c5221f]">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-full bg-[#141416] px-5 py-2 text-sm font-medium text-white"
            >
              Retry
            </button>
          </div>
        ) : deals.length === 0 ? (
          <div className="rounded-3xl border border-[#ececf1] bg-white p-10 text-center">
            <h2 className="font-semibold text-[#141416]">No open deals found</h2>
            <p className="mt-2 text-sm text-[#5c5f66]">
              Data rooms will appear once open deals are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {deals.map((deal) => (
              <article
                key={deal._id}
                className="flex flex-col rounded-3xl border border-[#ececf1] bg-white p-6 shadow-[0_8px_24px_rgba(20,20,22,0.03)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#5e3bee]">
                    {deal.dealCode}
                  </span>
                  <span className="rounded-full bg-[#f2ecff] px-2.5 py-0.5 text-xs font-medium text-[#4b29d6]">
                    {formatAssetType(deal.assetType)}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#141416]">
                  {deal.title}
                </h2>
                <p className="mt-1 text-sm text-[#757882]">{deal.location}</p>
                <p className="mt-2 text-xs text-[#5c5f66]">
                  Borrower: {deal.borrowerName}
                </p>

                <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
                  <Link
                    href={`/marketplace/${deal._id}/data-room`}
                    className="flex-1 rounded-full bg-[#141416] px-4 py-2 text-center text-xs font-medium text-white hover:bg-[#2a2a30]"
                  >
                    Open Data Room
                  </Link>
                  <Link
                    href={`/marketplace/${deal._id}`}
                    className="rounded-full border border-[#e2e2ea] px-4 py-2 text-xs font-medium text-[#5c5f66] hover:bg-[#f7f5fc]"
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
