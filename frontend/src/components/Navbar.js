"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const DASHBOARD_BY_ROLE = {
  investor: "/investor/dashboard",
  borrower: "/borrower/dashboard",
  admin: "/admin/dashboard",
};

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      setMenuOpen(false);
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  const navItems = [
    { href: "/marketplace", label: "Marketplace", badge: null },
    { href: "/data-room", label: "Data Room", badge: null },
    { href: "/investor/dashboard", label: "Portfolio", badge: "Preview" },
    { href: "/borrower/dashboard", label: "Borrow", badge: "Preview" },
  ];

  if (user?.role === "admin") {
    navItems.push({ href: "/admin/dashboard", label: "Admin", badge: "Preview" });
  }

  function isActive(href) {
    if (href === "/marketplace") {
      return pathname === "/marketplace" || (pathname.startsWith("/marketplace/") && !pathname.endsWith("/data-room"));
    }
    if (href === "/data-room") {
      return pathname === "/data-room" || pathname.endsWith("/data-room");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const dashboardHref = user ? DASHBOARD_BY_ROLE[user.role] || "/marketplace" : null;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5"
      >
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-sm font-bold text-white">
              C
            </span>
            <span>CrediFi</span>
          </Link>
          <span className="hidden rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200 sm:inline-block">
            Prototype MVP
          </span>
        </div>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 border-b-2 py-1 text-sm font-medium transition ${
                    active
                      ? "border-blue-700 text-blue-700"
                      : "border-transparent text-slate-700 hover:text-blue-700"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop Auth Controls + Mobile Menu Button */}
        <div className="flex items-center gap-3">
          {loading ? (
            <span className="text-xs text-slate-500" aria-live="polite">
              Checking session...
            </span>
          ) : user ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{user.name}</p>
                <p className="text-xs capitalize text-slate-500">{user.role}</p>
              </div>

              {dashboardHref && (
                <Link
                  href={dashboardHref}
                  className="rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Dashboard
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-3 md:flex">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-blue-700"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 md:hidden"
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="primary-mobile-menu"
          className="border-t border-slate-200 bg-white px-6 py-4 md:hidden"
        >
          <ul className="space-y-2">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-slate-200 pt-4">
            {loading ? (
              <p className="text-sm text-slate-500">Checking session...</p>
            ) : user ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs capitalize text-slate-500">{user.role} account</p>
                  </div>
                  {dashboardHref && (
                    <Link
                      href={dashboardHref}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white"
                    >
                      Dashboard
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-medium text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-blue-700 px-4 py-2.5 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
