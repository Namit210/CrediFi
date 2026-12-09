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
      <main className="flex flex-1 items-center justify-center bg-[#faf9fd] px-6 py-16">
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[#ececf1] bg-white px-6 py-5 text-sm font-medium text-[#5c5f66] shadow-[0_8px_24px_rgba(20,20,22,0.04)]"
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
