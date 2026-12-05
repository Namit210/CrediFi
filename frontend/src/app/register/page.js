"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const DASHBOARD_BY_ROLE = {
  investor: "/investor/dashboard",
  borrower: "/borrower/dashboard",
};

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "investor",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors({});

    try {
      const data = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      const loggedInUser = await refreshUser();
      const targetRole = loggedInUser?.role || data.user?.role || "investor";
      router.push(DASHBOARD_BY_ROLE[targetRole] || "/marketplace");
    } catch (err) {
      setError(err.message || "Registration failed");
      if (err.errors) {
        setFieldErrors(err.errors);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Join CrediFi</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create a prototype account to explore role-based workflows.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" aria-label="Registration form">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Full Name <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="register-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              minLength={2}
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.name) || undefined}
              placeholder="Enter your full name"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email Address <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="register-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(fieldErrors.email) || undefined}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="register-password"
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
            <p id="register-password-hint" className="mb-1.5 text-xs text-slate-500">
              Minimum 8 characters.
            </p>
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby="register-password-hint"
              aria-invalid={Boolean(fieldErrors.password) || undefined}
              placeholder="At least 8 characters"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="register-role"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Account Role
            </label>
            <select
              id="register-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            >
              <option value="investor">Investor</option>
              <option value="borrower">Borrower</option>
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              An account role in this demo does not constitute legal investor eligibility
              or KYC approval.
            </p>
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
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-700 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
