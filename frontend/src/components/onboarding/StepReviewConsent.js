"use client";

export default function StepReviewConsent({
  data,
  onEditStep,
  onToggleConsent,
  errors,
}) {
  const isOrg =
    data.basic.customerType === "company" ||
    data.basic.customerType === "institution";

  return (
    <section aria-label="Review and consent" className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1f1f1f]">
          Review & Create Your CrediFi Account
        </h1>
        <p className="mt-1.5 text-sm text-[#444746]">
          Verify your details below before submitting. You can edit any section.
        </p>
      </div>

      {/* Role & Basic Info Summary */}
      <div className="rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#1f1f1f]">
            Account & Basic Information
          </h2>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="rounded-full border border-[#dadce0] bg-white px-3 py-1 text-xs font-medium text-[#0b57d0] hover:bg-[#f1f4f9]"
          >
            Edit
          </button>
        </div>

        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#5f6368]">Selected Role</dt>
            <dd className="font-medium capitalize text-[#1f1f1f]">
              {data.role}{" "}
              <button
                type="button"
                onClick={() => onEditStep(0)}
                className="ml-2 text-xs font-normal text-[#0b57d0] hover:underline"
              >
                (Change)
              </button>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5f6368]">Full Name</dt>
            <dd className="font-medium text-[#1f1f1f]">{data.basic.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5f6368]">Email Address</dt>
            <dd className="font-medium text-[#1f1f1f]">{data.basic.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5f6368]">Phone Number</dt>
            <dd className="font-medium text-[#1f1f1f]">{data.basic.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5f6368]">Country of Residence</dt>
            <dd className="font-medium text-[#1f1f1f]">
              {data.basic.countryOfResidence}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5f6368]">Customer Type</dt>
            <dd className="font-medium capitalize text-[#1f1f1f]">
              {data.basic.customerType}
            </dd>
          </div>

          {isOrg && (
            <>
              <div>
                <dt className="text-xs text-[#5f6368]">Legal Company Name</dt>
                <dd className="font-medium text-[#1f1f1f]">
                  {data.basic.legalCompanyName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5f6368]">Designation</dt>
                <dd className="font-medium text-[#1f1f1f]">
                  {data.basic.designation}
                </dd>
              </div>
            </>
          )}
        </dl>
      </div>

      {/* Role-Specific Summary */}
      {data.role === "investor" ? (
        <div className="rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#1f1f1f]">
              Investor Preferences
            </h2>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="rounded-full border border-[#dadce0] bg-white px-3 py-1 text-xs font-medium text-[#0b57d0] hover:bg-[#f1f4f9]"
            >
              Edit
            </button>
          </div>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#5f6368]">Experience</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.investor.investmentExperience}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Intended Range</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.investor.investmentRange}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Preferred Duration</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.investor.preferredDuration}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Risk Preference</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.investor.riskPreference}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#5f6368]">Interests</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.investor.investmentInterests.join(", ")}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#5f6368]">Objectives</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.investor.investmentObjectives.join(", ")}
                {data.investor.otherObjective
                  ? ` (${data.investor.otherObjective})`
                  : ""}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#1f1f1f]">
              Borrower & Project Summary
            </h2>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="rounded-full border border-[#dadce0] bg-white px-3 py-1 text-xs font-medium text-[#0b57d0] hover:bg-[#f1f4f9]"
            >
              Edit
            </button>
          </div>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#5f6368]">Business Name</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.borrower.companyName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Financing Purpose</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.borrower.financingPurpose}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Funding Requirement</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.borrower.fundingRequirement}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Property</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.borrower.propertyType} • {data.borrower.propertyCity},{" "}
                {data.borrower.propertyState}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Estimated Property Value</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.borrower.estimatedPropertyValueCurrency}{" "}
                {Number(
                  data.borrower.estimatedPropertyValueAmount || 0
                ).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5f6368]">Timeline & Duration</dt>
              <dd className="font-medium text-[#1f1f1f]">
                {data.borrower.fundingTimeline} •{" "}
                {data.borrower.preferredLoanDuration}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Consents */}
      <fieldset className="space-y-3 rounded-2xl border border-[#e0e3e7] bg-white p-5">
        <legend className="text-sm font-semibold text-[#1f1f1f]">
          Consent & Acknowledgments
        </legend>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-[#1f1f1f]">
          <input
            type="checkbox"
            checked={data.consents.termsAccepted}
            onChange={(e) => onToggleConsent("termsAccepted", e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#0b57d0]"
          />
          <span>
            I agree to the <strong>Terms of Service</strong>.{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </span>
        </label>
        {errors.termsAccepted && (
          <p className="text-xs text-[#c5221f]">{errors.termsAccepted}</p>
        )}

        <label className="flex cursor-pointer items-start gap-3 text-sm text-[#1f1f1f]">
          <input
            type="checkbox"
            checked={data.consents.privacyAccepted}
            onChange={(e) => onToggleConsent("privacyAccepted", e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#0b57d0]"
          />
          <span>
            I acknowledge the <strong>Privacy Policy</strong>.{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </span>
        </label>
        {errors.privacyAccepted && (
          <p className="text-xs text-[#c5221f]">{errors.privacyAccepted}</p>
        )}

        <label className="flex cursor-pointer items-start gap-3 text-sm text-[#444746]">
          <input
            type="checkbox"
            checked={data.consents.marketingOptIn}
            onChange={(e) => onToggleConsent("marketingOptIn", e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#0b57d0]"
          />
          <span>
            I consent to receive relevant platform-related communications{" "}
            <span className="text-xs text-[#5f6368]">(Optional)</span>.
          </span>
        </label>
      </fieldset>

      <div
        role="note"
        className="rounded-2xl border border-[#e0e3e7] bg-[#f1f4f9] px-4 py-3 text-xs leading-relaxed text-[#444746]"
      >
        Registration creates your CrediFi account only. It does not constitute KYC/AML
        verification, regulatory investor eligibility, or approval for real-money
        transactions.
      </div>
    </section>
  );
}
