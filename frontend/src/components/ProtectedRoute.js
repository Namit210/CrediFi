"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const DASHBOARD_ROUTES = {
  investor: "/investor/dashboard",
  borrower: "/borrower/dashboard",
  admin: "/admin/dashboard",
};

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (role && user.role !== role) {
      router.replace(DASHBOARD_ROUTES[user.role] || "/marketplace");
    }
  }, [user, loading, role, router]);

  if (loading) {
    return (
      <main className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-16">
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white px-6 py-5 text-sm font-medium text-slate-700 shadow-sm"
        >
          Verifying your session...
        </div>
      </main>
    );
  }

  if (!user || (role && user.role !== role)) {
    return null;
  }

  return children;
}
