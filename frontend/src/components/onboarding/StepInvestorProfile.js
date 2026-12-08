"use client";

import {
  INVESTOR_DURATION_OPTIONS,
  INVESTOR_EXPERIENCE_OPTIONS,
  INVESTOR_INTEREST_OPTIONS,
  INVESTOR_OBJECTIVE_OPTIONS,
  INVESTOR_RANGE_OPTIONS,
  INVESTOR_RISK_OPTIONS,
} from "./onboardingData";

export default function StepInvestorProfile({
  subStep,
  investor,
  onChange,
  onToggleMulti,
  errors,
}) {
  if (subStep === 1) {
    return (
      <section aria-label="Investor experience and preferences" className="space-y-7">
        <div>
          <h1 className="text-2xl font-semibold text-[#1f1f1f]">
            Investor Profile — Experience & Focus
          </h1>
          <p className="mt-1.5 text-sm text-[#444746]">
            Help us tailor the opportunities shown in your CrediFi Marketplace.
          </p>
        </div>

        {/* A. Investment Experience */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-[#1f1f1f]">
            How would you describe your investment experience?{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {INVESTOR_EXPERIENCE_OPTIONS.map((opt) => {
              const checked = investor.investmentExperience === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    checked
                      ? "border-[#0b57d0] bg-[#f1f6fe]"
                      : "border-[#e0e3e7] bg-white hover:bg-[#f8f9fa]"
                  }`}
                >
                  <input
                    type="radio"
                    name="investmentExperience"
                    value={opt.value}
                    checked={checked}
                    onChange={() => onChange("investmentExperience", opt.value)}
                    className="mt-1 h-4 w-4 accent-[#0b57d0]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#1f1f1f]">
                      {opt.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#444746]">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.investmentExperience && (
            <p className="text-xs text-[#c5221f]">{errors.investmentExperience}</p>
          )}
        </fieldset>

        {/* B. Investment Interests */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-[#1f1f1f]">
            What types of investment opportunities interest you?{" "}
            <span className="font-normal text-[#5f6368]">(Select all that apply)</span>{" "}
            <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {INVESTOR_INTEREST_OPTIONS.map((item) => {
              const checked = investor.investmentInterests.includes(item);
              return (
                <label
                  key={item}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                    checked
                      ? "border-[#0b57d0] bg-[#f1f6fe] text-[#041e49]"
                      : "border-[#e0e3e7] bg-white text-[#444746] hover:bg-[#f8f9fa]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleMulti("investmentInterests", item)}
                    className="h-4 w-4 accent-[#0b57d0]"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
          {errors.investmentInterests && (
            <p className="text-xs text-[#c5221f]">{errors.investmentInterests}</p>
          )}
        </fieldset>

        {/* C & D: Range and Duration */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inv-range"
              className="mb-2 block text-sm font-medium text-[#1f1f1f]"
            >
              Intended investment range{" "}
              <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <select
              id="inv-range"
              value={investor.investmentRange}
              onChange={(e) => onChange("investmentRange", e.target.value)}
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
            >
              <option value="">Select range</option>
              {INVESTOR_RANGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.investmentRange && (
              <p className="mt-1 text-xs text-[#c5221f]">{errors.investmentRange}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="inv-duration"
              className="mb-2 block text-sm font-medium text-[#1f1f1f]"
            >
              Preferred investment duration{" "}
              <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <select
              id="inv-duration"
              value={investor.preferredDuration}
              onChange={(e) => onChange("preferredDuration", e.target.value)}
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
            >
              <option value="">Select duration</option>
              {INVESTOR_DURATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.preferredDuration && (
              <p className="mt-1 text-xs text-[#c5221f]">{errors.preferredDuration}</p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Investor objectives and risk preference" className="space-y-7">
      <div>
        <h1 className="text-2xl font-semibold text-[#1f1f1f]">
          Investor Profile — Objectives & Risk
        </h1>
        <p className="mt-1.5 text-sm text-[#444746]">
          Share your goals and optional background details.
        </p>
      </div>

      {/* E. Investment Objective */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-[#1f1f1f]">
          What is your primary investment objective?{" "}
          <span className="font-normal text-[#5f6368]">(Select all that apply)</span>{" "}
          <span aria-hidden="true" className="text-[#c5221f]">*</span>
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {INVESTOR_OBJECTIVE_OPTIONS.map((obj) => {
            const checked = investor.investmentObjectives.includes(obj);
            return (
              <label
                key={obj}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                  checked
                    ? "border-[#0b57d0] bg-[#f1f6fe] text-[#041e49]"
                    : "border-[#e0e3e7] bg-white text-[#444746] hover:bg-[#f8f9fa]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleMulti("investmentObjectives", obj)}
                  className="h-4 w-4 accent-[#0b57d0]"
                />
                <span>{obj}</span>
              </label>
            );
          })}
        </div>

        {investor.investmentObjectives.includes("Other") && (
          <div className="pt-1">
            <label
              htmlFor="inv-other-objective"
              className="mb-1 block text-xs font-medium text-[#444746]"
            >
              Please describe your objective
            </label>
            <input
              id="inv-other-objective"
              type="text"
              value={investor.otherObjective}
              onChange={(e) => onChange("otherObjective", e.target.value)}
              placeholder="Specify your investment objective"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
            />
          </div>
        )}

        {errors.investmentObjectives && (
          <p className="text-xs text-[#c5221f]">{errors.investmentObjectives}</p>
        )}
      </fieldset>

      {/* F. Risk Preference */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-[#1f1f1f]">
          What level of investment risk are you comfortable with?{" "}
          <span aria-hidden="true" className="text-[#c5221f]">*</span>
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-4">
          {INVESTOR_RISK_OPTIONS.map((risk) => {
            const checked = investor.riskPreference === risk;
            return (
              <label
                key={risk}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-3 text-sm font-medium transition ${
                  checked
                    ? "border-[#0b57d0] bg-[#d3e3fd] text-[#041e49]"
                    : "border-[#e0e3e7] bg-white text-[#444746] hover:bg-[#f8f9fa]"
                }`}
              >
                <input
                  type="radio"
                  name="riskPreference"
                  value={risk}
                  checked={checked}
                  onChange={() => onChange("riskPreference", risk)}
                  className="sr-only"
                />
                <span>{risk}</span>
              </label>
            );
          })}
        </div>
        <p className="rounded-xl bg-[#f1f4f9] px-3.5 py-2.5 text-xs text-[#444746]">
          These preferences help us personalize your experience. They do not establish
          investment suitability or eligibility.
        </p>
        {errors.riskPreference && (
          <p className="text-xs text-[#c5221f]">{errors.riskPreference}</p>
        )}
      </fieldset>

      {/* G. Additional Optional Fields */}
      <div className="space-y-4 rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
        <h2 className="text-sm font-semibold text-[#1f1f1f]">
          Additional Information <span className="font-normal text-[#5f6368]">(Optional)</span>
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inv-referral-source"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              How did you hear about CrediFi?
            </label>
            <input
              id="inv-referral-source"
              type="text"
              value={investor.referralSource}
              onChange={(e) => onChange("referralSource", e.target.value)}
              placeholder="e.g. LinkedIn, Partner, Search"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
          </div>

          <div>
            <label
              htmlFor="inv-referral-code"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Referral Code
            </label>
            <input
              id="inv-referral-code"
              type="text"
              value={investor.referralCode}
              onChange={(e) => onChange("referralCode", e.target.value)}
              placeholder="Optional code"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="inv-comments"
              className="mb-1.5 block text-xs font-medium text-[#444746]"
            >
              Additional Comments
            </label>
            <textarea
              id="inv-comments"
              rows={2}
              value={investor.additionalComments}
              onChange={(e) => onChange("additionalComments", e.target.value)}
              placeholder="Anything else you'd like us to know?"
              className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
