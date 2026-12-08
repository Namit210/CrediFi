"use client";

export default function StepWelcomeRole({ selectedRole, onSelectRole, error }) {
  return (
    <section aria-label="Welcome and role selection" className="space-y-6">
      <div>
        <span className="inline-block rounded-full bg-[#d3e3fd] px-3 py-1 text-xs font-medium text-[#041e49]">
          CrediFi Protocol
        </span>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#1f1f1f] sm:text-4xl">
          Welcome to CrediFi
        </h1>

        <p className="mt-3 text-base leading-relaxed text-[#444746]">
          Unlock opportunities in private credit. Discover real estate investment
          opportunities or access financing for your next project.
        </p>
      </div>

      <ul className="grid gap-3 rounded-2xl bg-[#f8f9fa] p-4 text-sm text-[#444746] sm:grid-cols-2">
        <li className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ea] text-xs font-semibold text-[#137333]"
          >
            ✓
          </span>
          <span>Explore private credit and real estate debt opportunities.</span>
        </li>
        <li className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ea] text-xs font-semibold text-[#137333]"
          >
            ✓
          </span>
          <span>Access financing for property and business projects.</span>
        </li>
      </ul>

      <div>
        <h2 className="text-lg font-semibold text-[#1f1f1f]">
          What brings you to CrediFi?
        </h2>

        <fieldset className="mt-4 grid gap-4 sm:grid-cols-2">
          <legend className="visually-hidden">Select your onboarding role</legend>

          {/* Investor Option */}
          <label
            className={`flex cursor-pointer flex-col rounded-2xl border-2 p-5 transition ${
              selectedRole === "investor"
                ? "border-[#0b57d0] bg-[#f1f6fe]"
                : "border-[#e0e3e7] bg-white hover:bg-[#f8f9fa]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d3e3fd] text-[#041e49]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-current"
                >
                  <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
                </svg>
              </div>
              <input
                type="radio"
                name="onboarding-role"
                value="investor"
                checked={selectedRole === "investor"}
                onChange={() => onSelectRole("investor")}
                className="mt-1 h-4 w-4 accent-[#0b57d0]"
              />
            </div>

            <span className="mt-4 text-lg font-semibold text-[#1f1f1f]">
              I&apos;m an Investor
            </span>
            <span className="mt-1.5 text-sm leading-relaxed text-[#444746]">
              I want to explore private credit and real estate investment
              opportunities.
            </span>
          </label>

          {/* Borrower Option */}
          <label
            className={`flex cursor-pointer flex-col rounded-2xl border-2 p-5 transition ${
              selectedRole === "borrower"
                ? "border-[#137333] bg-[#f2fbf5]"
                : "border-[#e0e3e7] bg-white hover:bg-[#f8f9fa]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e6f4ea] text-[#137333]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-current"
                >
                  <path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3zm5 15h-2v-6H9v6H7v-7.81l5-4.5 5 4.5V18z" />
                </svg>
              </div>
              <input
                type="radio"
                name="onboarding-role"
                value="borrower"
                checked={selectedRole === "borrower"}
                onChange={() => onSelectRole("borrower")}
                className="mt-1 h-4 w-4 accent-[#137333]"
              />
            </div>

            <span className="mt-4 text-lg font-semibold text-[#1f1f1f]">
              I&apos;m a Borrower
            </span>
            <span className="mt-1.5 text-sm leading-relaxed text-[#444746]">
              I want to raise funds for a property or business project.
            </span>
          </label>
        </fieldset>

        {error && (
          <p role="alert" className="mt-3 text-sm text-[#c5221f]">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
