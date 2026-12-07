"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { formatAssetType, formatCurrency, formatDate } from "@/lib/formatters";

export default function InvestorDashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "investor") return;
    let active = true;

    apiFetch("/investor/overview")
      .then((data) => {
        if (!active) return;
        setOverview(data);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load investor overview");
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const positions = overview?.positions ?? [];

  return (
    <ProtectedRoute role="investor">
      <main className="flex-1 bg-[#f8f9fa] px-6 py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-3xl font-semibold text-[#1f1f1f]">
                  Investor Portfolio
                </h1>
                <span className="rounded-full bg-[#fef7e0] px-3 py-0.5 text-xs font-medium text-[#b06000]">
                  Simulated Demo
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#444746]">
                {user?.name ?? "Investor"} • {user?.email}
              </p>
            </div>

            <Link
              href="/marketplace"
              className="rounded-full bg-[#0b57d0] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0842a0]"
            >
              Explore Deals
            </Link>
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
            aria-label="Portfolio summary metrics"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">
                Simulated Allocation
              </p>
              <p className="mt-2 text-3xl font-semibold text-[#1f1f1f]">
                {formatCurrency(overview?.summary?.totalAllocated ?? 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">Active Deals</p>
              <p className="mt-2 text-3xl font-semibold text-[#1f1f1f]">
                {overview?.summary?.activePositions ?? 0}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">
                Demo Allocations
              </p>
              <p className="mt-2 text-3xl font-semibold text-[#1f1f1f]">
                {overview?.summary?.totalInvestments ?? 0}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e0e3e7] bg-white p-5">
              <p className="text-xs font-medium text-[#5f6368]">
                Open Marketplace Deals
              </p>
              <p className="mt-2 text-3xl font-semibold text-[#137333]">
                {overview?.summary?.openMarketplaceDeals ?? 0}
              </p>
            </div>
          </section>

          <section
            aria-label="Simulated portfolio holdings"
            className="rounded-3xl border border-[#e0e3e7] bg-white p-6"
          >
            <h2 className="text-lg font-semibold text-[#1f1f1f]">
              My Simulated Allocations
            </h2>

            {loadingData ? (
              <p className="mt-5 text-sm text-[#5f6368]">Loading holdings...</p>
            ) : positions.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-[#f8f9fa] p-8 text-center">
                <h3 className="font-medium text-[#1f1f1f]">
                  No simulated allocations yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#444746]">
                  Open any deal in the Marketplace and submit a simulated demo
                  allocation to see it tracked here.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/marketplace"
                    className="rounded-full bg-[#0b57d0] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0842a0]"
                  >
                    Browse Marketplace
                  </Link>
                  <Link
                    href="/data-room"
                    className="rounded-full border border-[#dadce0] bg-white px-5 py-2.5 text-sm font-medium text-[#444746] hover:bg-[#f1f4f9]"
                  >
                    Open Data Rooms
                  </Link>
                </div>
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="holdings-table-caption"
                className="mt-5 overflow-x-auto"
              >
                <table className="min-w-full border-collapse text-left text-sm">
                  <caption id="holdings-table-caption" className="visually-hidden">
                    Simulated investor allocation ledger
                  </caption>
                  <thead>
                    <tr className="border-b border-[#e0e3e7] text-xs font-medium text-[#5f6368]">
                      <th scope="col" className="py-3 pr-4">Deal</th>
                      <th scope="col" className="py-3 pr-4">Asset Class</th>
                      <th scope="col" className="py-3 pr-4">Simulated Amount</th>
                      <th scope="col" className="py-3 pr-4">Target APY</th>
                      <th scope="col" className="py-3 pr-4">Status</th>
                      <th scope="col" className="py-3 pr-4">Date</th>
                      <th scope="col" className="py-3">Links</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f3f4]">
                    {positions.map((pos) => (
                      <tr key={pos._id} className="hover:bg-[#f8f9fa]">
                        <th scope="row" className="py-4 pr-4 font-medium text-[#1f1f1f]">
                          {pos.deal ? (
                            <div>
                              <span className="font-mono text-xs text-[#0b57d0]">
                                {pos.deal.dealCode}
                              </span>
                              <p>{pos.deal.title}</p>
                            </div>
                          ) : (
                            "Archived Deal"
                          )}
                        </th>
                        <td className="py-4 pr-4 text-[#444746]">
                          {pos.deal ? formatAssetType(pos.deal.assetType) : "—"}
                        </td>
                        <td className="py-4 pr-4 font-semibold text-[#1f1f1f]">
                          {formatCurrency(pos.amount)}
                          <span className="ml-2 rounded-full bg-[#fef7e0] px-2 py-0.5 text-[10px] font-medium text-[#b06000]">
                            Simulated
                          </span>
                        </td>
                        <td className="py-4 pr-4 font-medium text-[#137333]">
                          {pos.deal ? `${pos.deal.targetAPY}%` : "—"}
                        </td>
                        <td className="py-4 pr-4 capitalize text-[#444746]">
                          {pos.deal?.status || "—"}
                        </td>
                        <td className="py-4 pr-4 text-[#5f6368]">
                          {formatDate(pos.createdAt)}
                        </td>
                        <td className="py-4">
                          {pos.deal && (
                            <div className="flex gap-3">
                              <Link
                                href={`/marketplace/${pos.deal._id}`}
                                className="text-xs font-medium text-[#0b57d0] hover:underline"
                              >
                                Details
                              </Link>
                              <Link
                                href={`/marketplace/${pos.deal._id}/data-room`}
                                className="text-xs font-medium text-[#444746] hover:underline"
                              >
                                Data Room
                              </Link>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
