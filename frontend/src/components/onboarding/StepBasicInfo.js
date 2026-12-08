"use client";

import { useState } from "react";
import { COUNTRIES, CUSTOMER_TYPES } from "./onboardingData";

export default function StepBasicInfo({
  basic,
  onChange,
  errors,
  emailStatus,
  onCheckEmail,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isOrganization =
    basic.customerType === "company" || basic.customerType === "institution";

  return (
    <section aria-label="Basic customer information" className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1f1f1f]">
          Basic Customer Information
        </h1>
        <p className="mt-1.5 text-sm text-[#444746]">
          Tell us who you are and create your login credentials.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="onb-name"
            className="mb-1.5 block text-sm font-medium text-[#444746]"
          >
            Full Name <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <input
            id="onb-name"
            type="text"
            name="name"
            value={basic.name}
            onChange={(e) => onChange("name", e.target.value)}
            required
            autoComplete="name"
            aria-invalid={Boolean(errors.name) || undefined}
            placeholder="e.g. Jordan Taylor"
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="onb-email"
            className="mb-1.5 block text-sm font-medium text-[#444746]"
          >
            Email Address <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <input
            id="onb-email"
            type="email"
            name="email"
            value={basic.email}
            onChange={(e) => onChange("email", e.target.value)}
            onBlur={() => onCheckEmail(basic.email)}
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors.email) || undefined}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.email}</p>
          ) : emailStatus?.message ? (
            <p
              className={`mt-1 text-xs ${
                emailStatus.available ? "text-[#137333]" : "text-[#c5221f]"
              }`}
            >
              {emailStatus.message}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="onb-phone"
            className="mb-1.5 block text-sm font-medium text-[#444746]"
          >
            Phone Number <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <input
            id="onb-phone"
            type="tel"
            name="phone"
            value={basic.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            required
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone) || undefined}
            placeholder="+1 512 555 0199"
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.phone}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="onb-country"
            className="mb-1.5 block text-sm font-medium text-[#444746]"
          >
            Country of Residence <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </label>
          <select
            id="onb-country"
            name="countryOfResidence"
            value={basic.countryOfResidence}
            onChange={(e) => onChange("countryOfResidence", e.target.value)}
            required
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.countryOfResidence && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.countryOfResidence}</p>
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-[#444746]">
            Customer Type <span aria-hidden="true" className="text-[#c5221f]">*</span>
          </span>
          <div className="flex gap-2">
            {CUSTOMER_TYPES.map((type) => {
              const selected = basic.customerType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange("customerType", type.id)}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                    selected
                      ? "border-[#0b57d0] bg-[#d3e3fd] text-[#041e49]"
                      : "border-[#dadce0] bg-white text-[#444746] hover:bg-[#f1f4f9]"
                  }`}
                >
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Conditional Company / Institution Fields */}
      {isOrganization && (
        <div className="space-y-4 rounded-2xl border border-[#e0e3e7] bg-[#f8f9fa] p-5">
          <h2 className="text-sm font-semibold text-[#1f1f1f]">
            Organization Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="onb-legal-company"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Legal Company Name <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <input
                id="onb-legal-company"
                type="text"
                value={basic.legalCompanyName}
                onChange={(e) => onChange("legalCompanyName", e.target.value)}
                required
                aria-invalid={Boolean(errors.legalCompanyName) || undefined}
                placeholder="e.g. Oakridge Capital LLC"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
              />
              {errors.legalCompanyName && (
                <p className="mt-1 text-xs text-[#c5221f]">{errors.legalCompanyName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="onb-reg-country"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Company Registration Country{" "}
                <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <select
                id="onb-reg-country"
                value={basic.registrationCountry}
                onChange={(e) => onChange("registrationCountry", e.target.value)}
                required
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
                htmlFor="onb-biz-email"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Business Email (if different)
              </label>
              <input
                id="onb-biz-email"
                type="email"
                value={basic.businessEmail}
                onChange={(e) => onChange("businessEmail", e.target.value)}
                placeholder="team@company.com"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
              />
              {errors.businessEmail && (
                <p className="mt-1 text-xs text-[#c5221f]">{errors.businessEmail}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="onb-designation"
                className="mb-1.5 block text-xs font-medium text-[#444746]"
              >
                Designation / Role in Organization{" "}
                <span aria-hidden="true" className="text-[#c5221f]">*</span>
              </label>
              <input
                id="onb-designation"
                type="text"
                value={basic.designation}
                onChange={(e) => onChange("designation", e.target.value)}
                required
                aria-invalid={Boolean(errors.designation) || undefined}
                placeholder="e.g. Managing Partner"
                className="w-full rounded-xl border border-[#dadce0] bg-white px-3.5 py-2.5 text-sm text-[#1f1f1f]"
              />
              {errors.designation && (
                <p className="mt-1 text-xs text-[#c5221f]">{errors.designation}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Password & Confirmation */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="onb-password"
              className="block text-sm font-medium text-[#444746]"
            >
              Password <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <button
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
              className="text-xs font-medium text-[#0b57d0] hover:underline"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="onb-password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={basic.password}
            onChange={(e) => onChange("password", e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="onb-password-hint"
            aria-invalid={Boolean(errors.password) || undefined}
            placeholder="At least 8 characters"
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
          />
          <p id="onb-password-hint" className="mt-1 text-xs text-[#5f6368]">
            Use at least 8 characters. Passwords are hashed and never stored in plain
            text or browser storage.
          </p>
          {errors.password && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.password}</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="onb-confirm-password"
              className="block text-sm font-medium text-[#444746]"
            >
              Confirm Password{" "}
              <span aria-hidden="true" className="text-[#c5221f]">*</span>
            </label>
            <button
              type="button"
              aria-pressed={showConfirm}
              onClick={() => setShowConfirm((v) => !v)}
              className="text-xs font-medium text-[#0b57d0] hover:underline"
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="onb-confirm-password"
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            value={basic.confirmPassword}
            onChange={(e) => onChange("confirmPassword", e.target.value)}
            required
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword) || undefined}
            placeholder="Re-enter your password"
            className="w-full rounded-xl border border-[#dadce0] bg-white px-4 py-2.5 text-sm text-[#1f1f1f]"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-[#c5221f]">{errors.confirmPassword}</p>
          )}
        </div>
      </div>
    </section>
  );
}
