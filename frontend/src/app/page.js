import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex-1 bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
              CrediFi Protocol • Web2 Demonstration Milestone
            </p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Transparent Private Credit & Commercial Real Estate Workflows
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              Explore structured real-world-asset (RWA) lending opportunities, inspect
              standardized loan terms and collateral metrics, and review role-controlled
              data room metadata in one coherent platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/marketplace"
                className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
              >
                Explore Marketplace
              </Link>
              <Link
                href="/data-room"
                className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Browse Data Rooms
              </Link>
              <Link
                href="/register"
                className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Create Demo Account
              </Link>
            </div>
          </div>

          <div
            role="note"
            className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <strong className="font-semibold">Prototype Notice:</strong> All deals,
            target APY figures, and data room records shown in this application are
            synthetic demonstration data. No real investment solicitation, payment
            processing, KYC approval, or securities offering is active.
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <h2 className="text-2xl font-bold text-slate-900">
          Platform Capabilities
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Built incrementally across Foundation, Marketplace, and Data Room MVP phases.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              Available in MVP
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Public Deal Marketplace
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Search, filter by asset class and minimum target APY, sort
              deterministically, and inspect aggregate marketplace metrics backed by
              MongoDB.
            </p>
            <Link
              href="/marketplace"
              className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline"
            >
              Open Marketplace →
            </Link>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              Available in MVP
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Role-Protected Data Room
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              View published diligence document metadata grouped by category with
              server-side session and role enforcement. Placeholder records are
              explicitly labelled.
            </p>
            <Link
              href="/data-room"
              className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline"
            >
              Open Data Room Directory →
            </Link>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              Future Phases (Preview)
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Investor, Borrower & Admin Portals
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Authenticated HTTP-only cookie sessions and server-side role guards are
              live today; portfolio ledgers, borrower intake, and underwriting pipelines
              are staged for later releases.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline"
            >
              Sign In to Preview Portals →
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
}
