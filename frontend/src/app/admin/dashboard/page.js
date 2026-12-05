"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    apiFetch("/admin/overview")
      .then((data) => setOverview(data))
      .catch((err) => setError(err.message || "Unable to load admin overview"));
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
    <ProtectedRoute role="admin">
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-3xl font-bold text-slate-900">
                  Admin Operations Console
                </h1>
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Preview
                </span>
              </div>
              <p className="mt-2 text-slate-600">
                Signed in as {user?.name ?? "Admin"} ({user?.email})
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

          <section className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Open Deals</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {overview?.summary?.dealsByStatus?.open ?? 0}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Published Documents</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {overview?.summary?.publishedDocuments ?? 0}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Registered Accounts</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {overview?.summary?.registeredUsers ?? 0}
              </p>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/marketplace"
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Inspect Public Marketplace
            </Link>
            <Link
              href="/data-room"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Inspect Data Rooms
            </Link>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
