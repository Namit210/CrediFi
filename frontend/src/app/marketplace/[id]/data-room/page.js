"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  formatDate,
  formatDocCategory,
  formatFileSize,
} from "@/lib/formatters";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "loan_summary", label: "Loan Summary" },
  { value: "property", label: "Property" },
  { value: "financial", label: "Financial" },
  { value: "legal", label: "Legal" },
  { value: "due_diligence", label: "Due Diligence" },
  { value: "other", label: "Other" },
];

export default function DealDataRoomPage() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();

  const [deal, setDeal] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (authLoading || !id) return;
    let active = true;

    async function run() {
      try {
        const dealRes = await apiFetch(`/deals/${id}`);
        if (!active) return;
        setDeal(dealRes.deal);

        if (!user) {
          setDocuments([]);
          setError("");
          setErrorStatus(401);
          return;
        }

        const docsRes = await apiFetch(`/documents/${id}`);
        if (!active) return;
        setDocuments(docsRes.documents ?? []);
        setError("");
        setErrorStatus(0);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Failed to load data room");
        setErrorStatus(err.status || 500);
      } finally {
        if (active) setLoading(false);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, [authLoading, id, user, reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError("");
    setErrorStatus(0);
    setReloadKey((k) => k + 1);
  }

  const filteredDocuments = useMemo(() => {
    if (selectedCategory === "all") return documents;
    return documents.filter((doc) => doc.category === selectedCategory);
  }, [documents, selectedCategory]);

  if (authLoading || loading) {
    return (
      <main className="flex-1 bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-5xl">
          <p role="status" aria-live="polite" className="text-sm text-slate-600">
            Loading deal data room...
          </p>
          <div className="mt-6 h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={deal ? `/marketplace/${deal._id}` : "/marketplace"}
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            ← {deal ? "Back to Deal Details" : "Back to Marketplace"}
          </Link>

          <Link
            href="/data-room"
            className="text-sm font-medium text-slate-600 hover:text-blue-700"
          >
            All Data Rooms
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <p className="text-sm font-semibold text-blue-700">
                {deal ? `${deal.dealCode} • Data Room` : "Deal Data Room"}
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-900">
                {deal ? deal.title : "Diligence Documents"}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Published diligence document metadata for this facility.
              </p>
            </div>

            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              Sample metadata — no file attached
            </span>
          </div>

          {/* Unauthenticated Gate (401) */}
          {errorStatus === 401 ? (
            <section
              aria-label="Authentication required"
              className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center"
            >
              <h2 className="text-xl font-bold text-slate-900">
                Sign In Required for Data Room Access
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                Data room metadata is protected on the server and available to
                authenticated investors and authorized deal participants.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/login"
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Register Investor Account
                </Link>
              </div>
            </section>
          ) : errorStatus === 403 ? (
            <section
              role="alert"
              className="mt-8 rounded-xl border border-red-200 bg-red-50 p-8 text-center"
            >
              <h2 className="text-xl font-bold text-red-900">Access Restricted</h2>
              <p className="mt-2 text-sm text-red-800">
                {error ||
                  "Your account role does not have permission to view this deal's data room."}
              </p>
              <Link
                href={deal ? `/marketplace/${deal._id}` : "/marketplace"}
                className="mt-5 inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Return to Deal Overview
              </Link>
            </section>
          ) : error ? (
            <section
              role="alert"
              className="mt-8 rounded-xl border border-red-200 bg-red-50 p-8 text-center"
            >
              <h2 className="text-xl font-bold text-red-900">
                Unable to Load Data Room
              </h2>
              <p className="mt-2 text-sm text-red-800">{error}</p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Retry
                </button>
                <Link
                  href="/marketplace"
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Back to Marketplace
                </Link>
              </div>
            </section>
          ) : (
            <>
              {/* Category Filter */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter documents by category">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.value;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedCategory(cat.value)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                          active
                            ? "bg-blue-700 text-white"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                <span role="status" aria-live="polite" className="text-sm text-slate-600">
                  {filteredDocuments.length} document{filteredDocuments.length === 1 ? "" : "s"}
                </span>
              </div>

              {/* Document List */}
              {filteredDocuments.length === 0 ? (
                <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
                  <h2 className="font-semibold text-slate-900">
                    No published documents found
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {selectedCategory === "all"
                      ? "No published diligence records are currently available for this deal."
                      : "No published records match the selected category."}
                  </p>
                  {selectedCategory !== "all" && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("all")}
                      className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
                    >
                      Show All Categories
                    </button>
                  )}
                </div>
              ) : (
                <ul className="mt-6 space-y-4">
                  {filteredDocuments.map((doc) => (
                    <li
                      key={doc._id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                              {formatDocCategory(doc.category)}
                            </span>
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                              Published
                            </span>
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                              Sample metadata — no file attached
                            </span>
                          </div>

                          <h2 className="pt-1 text-lg font-bold text-slate-900">
                            {doc.title}
                          </h2>

                          {doc.description && (
                            <p className="text-sm text-slate-600">
                              {doc.description}
                            </p>
                          )}
                        </div>

                        <div className="text-left text-xs text-slate-500 sm:text-right">
                          <p className="font-mono font-medium text-slate-700">
                            {doc.fileName}
                          </p>
                          <p className="mt-1">
                            {doc.fileType} • {formatFileSize(doc.fileSize)}
                          </p>
                          <p className="mt-1">
                            Updated {formatDate(doc.updatedAt || doc.createdAt)}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500">
                        Placeholder record only. File binaries and signed download URLs
                        are disabled in the MVP demonstration.
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
