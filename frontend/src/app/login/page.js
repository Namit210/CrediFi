"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const DASHBOARD_BY_ROLE = {
  investor: "/investor/dashboard",
  borrower: "/borrower/dashboard",
  admin: "/admin/dashboard",
};

const DEMO_ACCOUNTS = [
  { label: "Demo Investor", email: "investor@credifi.demo", password: "DemoPassword123!" },
  { label: "Demo Borrower", email: "borrower@credifi.demo", password: "DemoPassword123!" },
  { label: "Demo Admin", email: "admin@credifi.demo", password: "DemoPassword123!" },
];

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      const loggedInUser = await refreshUser();
      if (!loggedInUser) {
        throw new Error("Login succeeded but session verification failed.");
      }

      router.push(DASHBOARD_BY_ROLE[loggedInUser.role] || "/marketplace");
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Sign In</h1>
          <p className="mt-2 text-sm text-slate-600">
            Access your CrediFi Protocol account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" aria-label="Sign in form">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email Address <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(error) || undefined}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700"
              >
                Password <span aria-hidden="true" className="text-red-600">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                {showPassword ? "Hide password" : "Show password"}
              </button>
            </div>

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              aria-invalid={Boolean(error) || undefined}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Quick-fill demo helper */}
        <section
          aria-label="Prototype demo accounts"
          className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Quick-Fill Demo Accounts (Seeded)
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => {
                  setFormData({ email: acct.email, password: acct.password });
                  setError("");
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {acct.label}
              </button>
            ))}
          </div>
        </section>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-blue-700 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
