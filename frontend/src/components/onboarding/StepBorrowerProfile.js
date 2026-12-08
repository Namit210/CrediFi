"use client";

import {
  BORROWER_DESIGNATION_OPTIONS,
  BORROWER_FINANCING_PURPOSES,
  BORROWER_FUNDING_REQUIREMENTS,
  BORROWER_FUNDING_TIMELINES,
  BORROWER_LOAN_DURATIONS,
  BORROWER_PROPERTY_TYPES,
  COUNTRIES,
  CURRENCIES,
} from "./onboardingData";

export default function StepBorrowerProfile({
  subStep,
  borrower,
  onChange,
  errors,
}) {
  if (subStep === 1) {
    return (
      <section aria-label="Borrower business and financing information" className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#1f1f1f]">
            Borrower Profile — Business & Financing
          </h1>
          <p className="mt-1.5 text-sm text-[#444746]">
            Tell us about your business and the financing you are seeking.
          </p>
        </div>

        {/* A. Business Information */}
        <div className="space-y-4 rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
          <h2 className="text-sm font-semibold text-[#1f1f1f]">
            Tell us about your business
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label
                htmlFor="bor-company-name"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Company / Business Name{" "}
                <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <input
                id="bor-company-name"
                type="text"
                value={borrower.companyName}
                onChange={(e) => onChange("companyName", e.target.value)}
                required
                aria-invalid={Boolean(errors.companyName) || undefined}
                placeholder="e.g. Sunbelt Holdings LLC"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-[#c5221f]">{errors.companyName}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="bor-reg-country"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Business Registration Country{" "}
                <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <select
                id="bor-reg-country"
                value={borrower.registrationCountry}
                onChange={(e) => onChange("registrationCountry", e.target.value)}
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bor-designation"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Your Designation{" "}
                <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <select
                id="bor-designation"
                value={borrower.designation}
                onChange={(e) => onChange("designation", e.target.value)}
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
              >
                {BORROWER_DESIGNATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* B & C: Financing Purpose and Funding Requirement */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bor-purpose"
              className="mb-1.5 block text-sm font-medium text-[#1f1f1f]"
            >
              What type of financing are you looking for?{" "}
              <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <select
              id="bor-purpose"
              value={borrower.financingPurpose}
              onChange={(e) => onChange("financingPurpose", e.target.value)}
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
            >
              <option value="">Select financing type</option>
              {BORROWER_FINANCING_PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.financingPurpose && (
              <p className="mt-1 text-xs text-[#c5221f]">{errors.financingPurpose}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="bor-funding-req"
              className="mb-1.5 block text-sm font-medium text-[#1f1f1f]"
            >
              How much funding do you need?{" "}
              <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <select
              id="bor-funding-req"
              value={borrower.fundingRequirement}
              onChange={(e) => onChange("fundingRequirement", e.target.value)}
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
            >
              <option value="">Select funding range</option>
              {BORROWER_FUNDING_REQUIREMENTS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {errors.fundingRequirement && (
              <p className="mt-1 text-xs text-[#c5221f]">{errors.fundingRequirement}</p>
            )}
          </div>
        </div>

        {/* D. Project Description */}
        <div>
          <label
            htmlFor="bor-project-desc"
            className="mb-1.5 block text-sm font-medium text-[#1f1f1f]"
          >
            Tell us about your project{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <textarea
            id="bor-project-desc"
            rows={4}
            value={borrower.projectDescription}
            onChange={(e) => onChange("projectDescription", e.target.value)}
            aria-invalid={Boolean(errors.projectDescription) || undefined}
            placeholder="Describe your project, funding requirements, how the funds will be used, and any relevant details."
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-3 text-sm text-[#1f1f1f]"
          />
          {errors.projectDescription && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.projectDescription}</p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Property valuation and timeline" className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1f1f1f]">
          Borrower Profile — Property & Timeline
        </h1>
        <p className="mt-1.5 text-sm text-[#444746]">
          Provide high-level collateral details. Sensitive financial documents are not
          collected during initial onboarding.
        </p>
      </div>

      {/* E. Property Location */}
      <div className="space-y-4 rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
        <h2 className="text-sm font-semibold text-[#1f1f1f]">
          Where is the property located?
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="bor-prop-country"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Country <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <select
              id="bor-prop-country"
              value={borrower.propertyCountry}
              onChange={(e) => onChange("propertyCountry", e.target.value)}
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bor-prop-state"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              State / Province{" "}
              <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <input
              id="bor-prop-state"
              type="text"
              value={borrower.propertyState}
              onChange={(e) => onChange("propertyState", e.target.value)}
              placeholder="e.g. Texas"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
            {errors.propertyState && (
              <p className="mt-1 text-xs text-[#c5221f]">{errors.propertyState}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="bor-prop-city"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              City <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <input
              id="bor-prop-city"
              type="text"
              value={borrower.propertyCity}
              onChange={(e) => onChange("propertyCity", e.target.value)}
              placeholder="e.g. Austin"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
            {errors.propertyCity && (
              <p className="mt-1 text-xs text-[#c5221f]">{errors.propertyCity}</p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="bor-prop-address"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Property Address <span className="text-[#5f6368]">(Optional)</span>
            </label>
            <input
              id="bor-prop-address"
              type="text"
              value={borrower.propertyAddress}
              onChange={(e) => onChange("propertyAddress", e.target.value)}
              placeholder="Street address (optional at initial stage)"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
          </div>
        </div>
      </div>

      {/* F, I, J: Property Type, Loan Duration, Timeline */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="bor-prop-type"
            className="mb-1.5 block text-xs font-medium text-[#444746]"
          >
            Property Type <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <select
            id="bor-prop-type"
            value={borrower.propertyType}
            onChange={(e) => onChange("propertyType", e.target.value)}
            className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
          >
            <option value="">Select type</option>
            {BORROWER_PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errors.propertyType && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.propertyType}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="bor-loan-duration"
            className="mb-1.5 block text-xs font-medium text-[#444746]"
          >
            Preferred Loan Duration{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <select
            id="bor-loan-duration"
            value={borrower.preferredLoanDuration}
            onChange={(e) => onChange("preferredLoanDuration", e.target.value)}
            className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
          >
            <option value="">Select duration</option>
            {BORROWER_LOAN_DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {errors.preferredLoanDuration && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.preferredLoanDuration}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="bor-timeline"
            className="mb-1.5 block text-xs font-medium text-[#444746]"
          >
            When do you need funding?{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <select
            id="bor-timeline"
            value={borrower.fundingTimeline}
            onChange={(e) => onChange("fundingTimeline", e.target.value)}
            className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
          >
            <option value="">Select timeline</option>
            {BORROWER_FUNDING_TIMELINES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errors.fundingTimeline && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.fundingTimeline}</p>
          )}
        </div>
      </div>

      {/* G & H: Property Valuation & Existing Equity */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#e0e3e7] bg-white p-4">
          <label
            htmlFor="bor-prop-value"
            className="mb-2 block text-sm font-medium text-[#1f1f1f]"
          >
            Estimated Property Value{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Property valuation currency"
              value={borrower.estimatedPropertyValueCurrency}
              onChange={(e) =>
                onChange("estimatedPropertyValueCurrency", e.target.value)
              }
              className="rounded-xl border border-[#dadce0] bg-[#f8f9fa] px-3 py-2.5 text-sm text-[#1f1f1f]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              id="bor-prop-value"
              type="number"
              min="0"
              step="1000"
              value={borrower.estimatedPropertyValueAmount}
              onChange={(e) =>
                onChange("estimatedPropertyValueAmount", e.target.value)
              }
              placeholder="e.g. 2500000"
              className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
          </div>
          {errors.estimatedPropertyValueAmount && (
            <p className="mt-1 text-xs text-[#c5221f]">
              {errors.estimatedPropertyValueAmount}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#e0e3e7] bg-white p-4">
          <label
            htmlFor="bor-equity-amount"
            className="mb-2 block text-sm font-medium text-[#1f1f1f]"
          >
            Existing Equity Invested
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Existing equity currency"
              disabled={borrower.existingEquityNotDetermined}
              value={borrower.existingEquityCurrency}
              onChange={(e) => onChange("existingEquityCurrency", e.target.value)}
              className="rounded-xl border border-[#dadce0] bg-[#f8f9fa] px-3 py-2.5 text-sm text-[#1f1f1f] disabled:opacity-50"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              id="bor-equity-amount"
              type="number"
              min="0"
              step="1000"
              disabled={borrower.existingEquityNotDetermined}
              value={borrower.existingEquityAmount}
              onChange={(e) => onChange("existingEquityAmount", e.target.value)}
              placeholder="e.g. 500000"
              className="w-full rounded-xl border border-[#dadce0] px-3.5 py-2.5 text-sm text-[#1f1f1f] disabled:bg-[#f1f3f4] disabled:opacity-60"
            />
          </div>
          <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-xs text-[#444746]">
            <input
              type="checkbox"
              checked={borrower.existingEquityNotDetermined}
              onChange={(e) =>
                onChange("existingEquityNotDetermined", e.target.checked)
              }
              className="h-4 w-4 accent-[#0b57d0]"
            />
            <span>Not determined yet.</span>
          </label>
          {errors.existingEquityAmount && (
            <p className="mt-1 text-xs text-[#c5221f]">
              {errors.existingEquityAmount}
            </p>
          )}
        </div>
      </div>

      {/* K. Additional Borrower Information */}
      <div className="space-y-4 rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
        <h2 className="text-sm font-semibold text-[#1f1f1f]">
          Additional Borrower Details{" "}
          <span className="font-normal text-[#5f6368]">(Optional)</span>
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bor-liabilities"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Existing Loans / Liabilities
            </label>
            <input
              id="bor-liabilities"
              type="text"
              value={borrower.existingLiabilities}
              onChange={(e) => onChange("existingLiabilities", e.target.value)}
              placeholder="Optional summary"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="bor-fundraising-exp"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Previous Fundraising Experience
            </label>
            <input
              id="bor-fundraising-exp"
              type="text"
              value={borrower.previousFundraisingExperience}
              onChange={(e) =>
                onChange("previousFundraisingExperience", e.target.value)
              }
              placeholder="Optional summary"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="bor-ref-source"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              How did you hear about CrediFi?
            </label>
            <input
              id="bor-ref-source"
              type="text"
              value={borrower.referralSource}
              onChange={(e) => onChange("referralSource", e.target.value)}
              placeholder="e.g. Referral, LinkedIn"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="bor-ref-code"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Referral Code
            </label>
            <input
              id="bor-ref-code"
              type="text"
              value={borrower.referralCode}
              onChange={(e) => onChange("referralCode", e.target.value)}
              placeholder="Optional code"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="bor-comments"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Additional Comments
            </label>
            <textarea
              id="bor-comments"
              rows={2}
              value={borrower.additionalComments}
              onChange={(e) => onChange("additionalComments", e.target.value)}
              placeholder="Any additional project context"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
