"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function InvestorDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "investor") return;
    apiFetch("/investor/overview")
      .then((data) => setOverview(data))
      .catch((err) => setError(err.message || "Unable to load investor overview"));
  }, [user]);

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
    } catch (err) {
      setError(err.message || "Logout failed");
    }
  }

  return (
    <ProtectedRoute role="investor">
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-3xl font-bold text-slate-900">
                  Investor Dashboard
                </h1>
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Preview
                </span>
              </div>
              <p className="mt-2 text-slate-600">
                Welcome, {user?.name ?? "Investor"} ({user?.email})
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>

          {overview?.notice && (
            <div
              role="note"
              className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              {overview.notice}
            </div>
          )}

          {error && (
            <p role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-800">
              {error}
            </p>
          )}

          {/* Empty Holdings State (PORT-005) */}
          <section
            aria-label="Portfolio holdings"
            className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
          >
            <h2 className="text-xl font-bold text-slate-900">My Holdings</h2>
            <p className="mt-2 text-sm text-slate-600">
              You have no active holdings recorded. Live allocation ledgers and
              distribution schedules are planned for Phase 5.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/marketplace"
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Explore Open Deals
              </Link>
              <Link
                href="/data-room"
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Open Data Rooms
              </Link>
            </div>
          </section>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                Active in MVP
              </span>
              <h2 className="mt-3 font-semibold text-slate-900">
                Investment Marketplace
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {overview?.summary?.openMarketplaceDeals ?? "—"} open sample deals
                available to inspect.
              </p>
              <Link
                href="/marketplace"
                className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline"
              >
                Browse Deals →
              </Link>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                Coming Soon (Phase 5)
              </span>
              <h2 className="mt-3 font-semibold text-slate-900">
                Yield & Distributions
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Accrued, claimable, and paid yield ledger tracking with authoritative
                as-of timestamps.
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                Coming Soon (Phase 5)
              </span>
              <h2 className="mt-3 font-semibold text-slate-900">
                Activity Ledger
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Chronological ledger of verified subscriptions, repayments, and tax
                documents.
              </p>
            </article>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
