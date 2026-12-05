"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function BorrowerDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "borrower") return;
    apiFetch("/borrower/overview")
      .then((data) => setOverview(data))
      .catch((err) => setError(err.message || "Unable to load borrower overview"));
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
    <ProtectedRoute role="borrower">
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-3xl font-bold text-slate-900">
                  Borrower Dashboard
                </h1>
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Preview
                </span>
              </div>
              <p className="mt-2 text-slate-600">
                Welcome, {user?.name ?? "Borrower"} ({user?.email})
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

          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Loan Applications & Facilities
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Associated facilities: {overview?.summary?.associatedFacilities ?? 0}.
              No active loan applications exist in this prototype.
            </p>
            <div className="mt-5">
              <Link
                href="/marketplace"
                className="inline-block rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                View Public Marketplace
              </Link>
            </div>
          </section>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                Coming Soon (Phase 4)
              </span>
              <h2 className="mt-3 font-semibold text-slate-900">
                My Loan Applications
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Create application drafts, respond to information requests, and track
                review status.
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                Coming Soon (Phase 4)
              </span>
              <h2 className="mt-3 font-semibold text-slate-900">
                Evidence Checklist
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Upload requested entity, collateral, and financial documentation via
                secure storage.
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                Coming Soon (Phase 5)
              </span>
              <h2 className="mt-3 font-semibold text-slate-900">
                Repayment Schedule
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Review contractual due dates, balances, and verified servicing records.
              </p>
            </article>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
