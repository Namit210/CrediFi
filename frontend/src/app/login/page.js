"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const DASHBOARD_BY_ROLE = {
  investor: "/investor/dashboard",
  borrower: "/borrower/dashboard",
  admin: "/admin/dashboard",
};

const DEMO_ACCOUNTS = [
  {
    id: "investor",
    label: "Demo Investor",
    email: "investor@credifi.demo",
    password: "DemoPassword123!",
  },
  {
    id: "borrower",
    label: "Demo Borrower",
    email: "borrower@credifi.demo",
    password: "DemoPassword123!",
  },
  {
    id: "admin",
    label: "Demo Admin",
    email: "admin@credifi.demo",
    password: "DemoPassword123!",
  },
];

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const demoParam = searchParams.get("demo");
  const matchedDemo = DEMO_ACCOUNTS.find((a) => a.id === demoParam);

  const [formData, setFormData] = useState({
    email: matchedDemo?.email || "",
    password: matchedDemo?.password || "",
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
    <main className="flex flex-1 items-center justify-center bg-[#f8f9fa] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#e0e3e7] bg-white p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold text-[#1f1f1f]">Sign in</h1>
          <p className="mt-2 text-sm text-[#444746]">
            Access your CrediFi Protocol account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" aria-label="Sign in form">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-[#444746]"
            >
              Email Address <span aria-hidden="true" className="text-[#c5221f]">*</span>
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
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-3 text-base text-[#1f1f1f]"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#444746]"
              >
                Password <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs font-medium text-[#0b57d0] hover:underline"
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
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-3 text-base text-[#1f1f1f]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#f6aea9] bg-[#fce8e6] p-3 text-sm text-[#c5221f]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#0b57d0] py-3 text-sm font-medium text-white transition hover:bg-[#0842a0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Quick-fill demo helper */}
        <section
          aria-label="Prototype demo accounts"
          className="mt-6 rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-4"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-[#5f6368]">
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
                className="rounded-full border border-[#dadce0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#444746] hover:bg-[#f1f4f9]"
              >
                {acct.label}
              </button>
            ))}
          </div>
        </section>

        <p className="mt-6 text-center text-sm text-[#444746]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-[#0b57d0] hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-[#f8f9fa] px-4 py-12 text-sm text-[#444746]">
          Loading sign in...
        </main>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
