"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  clearOnboardingDraft,
  createInitialOnboardingState,
  loadOnboardingDraft,
  saveOnboardingDraft,
} from "./onboardingData";
import StepWelcomeRole from "./StepWelcomeRole";
import StepBasicInfo from "./StepBasicInfo";
import StepInvestorProfile from "./StepInvestorProfile";
import StepBorrowerProfile from "./StepBorrowerProfile";
import StepReviewConsent from "./StepReviewConsent";

const STEP_LABELS = [
  "Welcome & Role",
  "Basic Info",
  "Profile Details",
  "Preferences",
  "Review & Consent",
];

const DASHBOARD_BY_ROLE = {
  investor: "/investor/dashboard",
  borrower: "/borrower/dashboard",
};

export default function OnboardingFlow({ initialRole = "", initialStep = 0 }) {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [step, setStep] = useState(initialStep);
  const [data, setData] = useState(() => createInitialOnboardingState(initialRole));
  const [errors, setErrors] = useState({});
  const [emailStatus, setEmailStatus] = useState(null);
  const [savedNotice, setSavedNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Restore non-sensitive draft after mount (never restores passwords)
  useEffect(() => {
    let active = true;
    const draft = loadOnboardingDraft();
    if (!draft) return undefined;

    Promise.resolve().then(() => {
      if (!active) return;
      setData((prev) => ({
        role: initialRole || draft.role || prev.role,
        basic: {
          ...prev.basic,
          ...(draft.basic || {}),
          password: "",
          confirmPassword: "",
        },
        investor: { ...prev.investor, ...(draft.investor || {}) },
        borrower: { ...prev.borrower, ...(draft.borrower || {}) },
        consents: { ...prev.consents, ...(draft.consents || {}) },
      }));

      if (
        !initialRole &&
        typeof draft.step === "number" &&
        draft.step >= 0 &&
        draft.step <= 4
      ) {
        setStep(draft.step);
      }
    });

    return () => {
      active = false;
    };
  }, [initialRole]);

  async function checkEmailAvailability(email) {
    const trimmed = String(email || "").trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailStatus(null);
      return true;
    }

    try {
      const res = await apiFetch("/auth/check-email", {
        method: "POST",
        body: JSON.stringify({ email: trimmed }),
      });
      setEmailStatus({ available: res.available, message: res.message });
      return res.available;
    } catch {
      setEmailStatus(null);
      return true;
    }
  }

  function updateBasic(field, value) {
    setData((prev) => ({
      ...prev,
      basic: { ...prev.basic, [field]: value },
    }));
    if (field === "email") setEmailStatus(null);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function updateInvestor(field, value) {
    setData((prev) => ({
      ...prev,
      investor: { ...prev.investor, [field]: value },
    }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function toggleInvestorMulti(field, item) {
    setData((prev) => {
      const current = prev.investor[field] || [];
      const exists = current.includes(item);
      const next = exists ? current.filter((x) => x !== item) : [...current, item];
      return {
        ...prev,
        investor: { ...prev.investor, [field]: next },
      };
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function updateBorrower(field, value) {
    setData((prev) => ({
      ...prev,
      borrower: { ...prev.borrower, [field]: value },
    }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function updateConsent(field, value) {
    setData((prev) => ({
      ...prev,
      consents: { ...prev.consents, [field]: value },
    }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  async function validateCurrentStep() {
    const nextErrors = {};

    if (step === 0) {
      if (!data.role) {
        nextErrors.role = "Please select whether you are an Investor or a Borrower.";
      }
    }

    if (step === 1) {
      const b = data.basic;
      if (!b.name.trim() || b.name.trim().length < 2) {
        nextErrors.name = "Full name is required (at least 2 characters).";
      }
      if (!b.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) {
        nextErrors.email = "Please enter a valid email address.";
      } else {
        const available = await checkEmailAvailability(b.email);
        if (!available) {
          nextErrors.email = "This email is already registered. Please sign in instead.";
        }
      }
      if (!b.phone.trim() || !/^[+0-9()\-\s]{7,25}$/.test(b.phone.trim())) {
        nextErrors.phone = "Please enter a valid phone number.";
      }
      if (!b.countryOfResidence) {
        nextErrors.countryOfResidence = "Country of residence is required.";
      }
      if (b.customerType === "company" || b.customerType === "institution") {
        if (!b.legalCompanyName.trim()) {
          nextErrors.legalCompanyName = "Legal company name is required.";
        }
        if (!b.designation.trim()) {
          nextErrors.designation = "Designation / role is required.";
        }
        if (
          b.businessEmail.trim() &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.businessEmail.trim())
        ) {
          nextErrors.businessEmail = "Please enter a valid business email.";
        }
      }
      if (!b.password || b.password.length < 8) {
        nextErrors.password = "Password must be at least 8 characters.";
      }
      if (b.confirmPassword !== b.password) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    if (step === 2 && data.role === "investor") {
      if (!data.investor.investmentExperience) {
        nextErrors.investmentExperience = "Please select your investment experience.";
      }
      if (data.investor.investmentInterests.length === 0) {
        nextErrors.investmentInterests = "Select at least one opportunity type.";
      }
      if (!data.investor.investmentRange) {
        nextErrors.investmentRange = "Please select your intended range.";
      }
      if (!data.investor.preferredDuration) {
        nextErrors.preferredDuration = "Please select your preferred duration.";
      }
    }

    if (step === 3 && data.role === "investor") {
      if (data.investor.investmentObjectives.length === 0) {
        nextErrors.investmentObjectives = "Select at least one primary objective.";
      }
      if (!data.investor.riskPreference) {
        nextErrors.riskPreference = "Please select a risk preference.";
      }
    }

    if (step === 2 && data.role === "borrower") {
      if (!data.borrower.companyName.trim()) {
        nextErrors.companyName = "Company / business name is required.";
      }
      if (!data.borrower.financingPurpose) {
        nextErrors.financingPurpose = "Please select a financing purpose.";
      }
      if (!data.borrower.fundingRequirement) {
        nextErrors.fundingRequirement = "Please select a funding requirement.";
      }
      if (
        !data.borrower.projectDescription.trim() ||
        data.borrower.projectDescription.trim().length < 10
      ) {
        nextErrors.projectDescription =
          "Please describe your project (at least 10 characters).";
      }
    }

    if (step === 3 && data.role === "borrower") {
      if (!data.borrower.propertyState.trim()) {
        nextErrors.propertyState = "State / province is required.";
      }
      if (!data.borrower.propertyCity.trim()) {
        nextErrors.propertyCity = "City is required.";
      }
      if (!data.borrower.propertyType) {
        nextErrors.propertyType = "Please select a property type.";
      }
      if (!data.borrower.preferredLoanDuration) {
        nextErrors.preferredLoanDuration = "Please select a preferred loan duration.";
      }
      if (!data.borrower.fundingTimeline) {
        nextErrors.fundingTimeline = "Please select a funding timeline.";
      }
      if (
        data.borrower.estimatedPropertyValueAmount === "" ||
        Number(data.borrower.estimatedPropertyValueAmount) <= 0
      ) {
        nextErrors.estimatedPropertyValueAmount =
          "Please enter an estimated property value.";
      }
      if (
        !data.borrower.existingEquityNotDetermined &&
        data.borrower.existingEquityAmount === ""
      ) {
        nextErrors.existingEquityAmount =
          'Enter existing equity or choose "Not determined yet."';
      }
    }

    if (step === 4) {
      if (!data.consents.termsAccepted) {
        nextErrors.termsAccepted = "You must agree to the Terms of Service.";
      }
      if (!data.consents.privacyAccepted) {
        nextErrors.privacyAccepted = "You must acknowledge the Privacy Policy.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleNext() {
    setSavedNotice("");
    const valid = await validateCurrentStep();
    if (!valid) return;

    const nextStep = Math.min(4, step + 1);
    saveOnboardingDraft(nextStep, data);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setSavedNotice("");
    setErrors({});
    const prevStep = Math.max(0, step - 1);
    saveOnboardingDraft(prevStep, data);
    setStep(prevStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSaveProgress() {
    saveOnboardingDraft(step, data);
    setSavedNotice("Progress saved locally (passwords excluded for security).");
  }

  async function handleFinalSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    const valid = await validateCurrentStep();
    if (!valid) return;

    setSubmitting(true);

    try {
      const payload = {
        name: data.basic.name.trim(),
        email: data.basic.email.trim().toLowerCase(),
        password: data.basic.password,
        role: data.role,
        phone: data.basic.phone.trim(),
        countryOfResidence: data.basic.countryOfResidence,
        customerType: data.basic.customerType,
        consents: data.consents,
      };

      if (
        data.basic.customerType === "company" ||
        data.basic.customerType === "institution"
      ) {
        payload.companyDetails = {
          legalCompanyName: data.basic.legalCompanyName.trim(),
          registrationCountry: data.basic.registrationCountry,
          businessEmail: data.basic.businessEmail.trim(),
          designation: data.basic.designation.trim(),
        };
      }

      if (data.role === "investor") {
        payload.investorProfile = data.investor;
      } else {
        payload.borrowerProfile = {
          companyName: data.borrower.companyName.trim(),
          registrationCountry: data.borrower.registrationCountry,
          designation: data.borrower.designation,
          financingPurpose: data.borrower.financingPurpose,
          fundingRequirement: data.borrower.fundingRequirement,
          projectDescription: data.borrower.projectDescription.trim(),
          propertyCountry: data.borrower.propertyCountry,
          propertyState: data.borrower.propertyState.trim(),
          propertyCity: data.borrower.propertyCity.trim(),
          propertyAddress: data.borrower.propertyAddress.trim(),
          propertyType: data.borrower.propertyType,
          estimatedPropertyValue: {
            amount: Number(data.borrower.estimatedPropertyValueAmount || 0),
            currency: data.borrower.estimatedPropertyValueCurrency || "USD",
          },
          existingEquity: {
            amount: data.borrower.existingEquityNotDetermined
              ? null
              : Number(data.borrower.existingEquityAmount || 0),
            currency: data.borrower.existingEquityCurrency || "USD",
            notDetermined: Boolean(data.borrower.existingEquityNotDetermined),
          },
          preferredLoanDuration: data.borrower.preferredLoanDuration,
          fundingTimeline: data.borrower.fundingTimeline,
          existingLiabilities: data.borrower.existingLiabilities.trim(),
          previousFundraisingExperience:
            data.borrower.previousFundraisingExperience.trim(),
          referralSource: data.borrower.referralSource.trim(),
          referralCode: data.borrower.referralCode.trim(),
          additionalComments: data.borrower.additionalComments.trim(),
        };
      }

      const res = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      clearOnboardingDraft();
      const user = await refreshUser();
      const targetRole = user?.role || res.user?.role || data.role;
      router.push(DASHBOARD_BY_ROLE[targetRole] || "/marketplace");
    } catch (err) {
      setSubmitError(err.message || "Account creation failed. Please review your details.");
    } finally {
      setSubmitting(false);
    }
  }

  const progressPct = ((step + 1) / STEP_LABELS.length) * 100;

  return (
    <main className="flex flex-1 items-start justify-center bg-[#f8f9fa] px-4 py-8 sm:px-6 sm:py-10">
      <div className="w-full max-w-4xl rounded-3xl border border-[#e0e3e7] bg-white p-6 sm:p-10">
        {/* Header Progress + Skip */}
        <div className="border-b border-[#e0e3e7] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#d3e3fd] px-3 py-1 text-xs font-semibold text-[#041e49]">
                Step {step + 1} of {STEP_LABELS.length}
              </span>
              <span className="text-sm font-medium text-[#1f1f1f]">
                {STEP_LABELS[step]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-xs font-medium text-[#0b57d0] hover:bg-[#f1f4f9]"
              >
                Already registered? Sign in
              </Link>
              <button
                type="button"
                onClick={() => router.push("/marketplace")}
                className="rounded-full border border-[#dadce0] px-4 py-1.5 text-xs font-medium text-[#444746] transition hover:bg-[#f1f4f9] hover:text-[#1f1f1f]"
              >
                Skip →
              </button>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={STEP_LABELS.length}
            aria-label="Onboarding progress"
            className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e0e3e7]"
          >
            <div
              className="h-full rounded-full bg-[#0b57d0] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <form onSubmit={handleFinalSubmit} className="pt-7">
          {step === 0 && (
            <StepWelcomeRole
              selectedRole={data.role}
              onSelectRole={(role) => {
                setData((prev) => ({ ...prev, role }));
                if (errors.role) setErrors((prev) => ({ ...prev, role: "" }));
              }}
              error={errors.role}
            />
          )}

          {step === 1 && (
            <StepBasicInfo
              basic={data.basic}
              onChange={updateBasic}
              errors={errors}
              emailStatus={emailStatus}
              onCheckEmail={checkEmailAvailability}
            />
          )}

          {step === 2 && data.role === "investor" && (
            <StepInvestorProfile
              subStep={1}
              investor={data.investor}
              onChange={updateInvestor}
              onToggleMulti={toggleInvestorMulti}
              errors={errors}
            />
          )}

          {step === 3 && data.role === "investor" && (
            <StepInvestorProfile
              subStep={2}
              investor={data.investor}
              onChange={updateInvestor}
              onToggleMulti={toggleInvestorMulti}
              errors={errors}
            />
          )}

          {step === 2 && data.role === "borrower" && (
            <StepBorrowerProfile
              subStep={1}
              borrower={data.borrower}
              onChange={updateBorrower}
              errors={errors}
            />
          )}

          {step === 3 && data.role === "borrower" && (
            <StepBorrowerProfile
              subStep={2}
              borrower={data.borrower}
              onChange={updateBorrower}
              errors={errors}
            />
          )}

          {step === 4 && (
            <StepReviewConsent
              data={data}
              onEditStep={(targetStep) => {
                setErrors({});
                setStep(targetStep);
              }}
              onToggleConsent={updateConsent}
              errors={errors}
            />
          )}

          {savedNotice && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-[#ceead6] bg-[#e6f4ea] px-4 py-2.5 text-xs text-[#137333]"
            >
              {savedNotice}
            </p>
          )}

          {submitError && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-[#f6aea9] bg-[#fce8e6] px-4 py-3 text-sm text-[#c5221f]"
            >
              {submitError}
            </p>
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e3e7] pt-6">
            <div className="flex items-center gap-2.5">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="rounded-full border border-[#dadce0] bg-white px-5 py-2.5 text-sm font-medium text-[#444746] hover:bg-[#f1f4f9]"
                >
                  Back
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push("/marketplace")}
                  className="rounded-full px-4 py-2.5 text-sm font-medium text-[#5f6368] hover:bg-[#f1f4f9]"
                >
                  Skip to Marketplace
                </button>
              )}

              {step > 0 && step < 4 && (
                <button
                  type="button"
                  onClick={handleSaveProgress}
                  className="rounded-full px-4 py-2.5 text-xs font-medium text-[#0b57d0] hover:bg-[#f1f4f9]"
                >
                  Save & Continue Later
                </button>
              )}
            </div>

            <div>
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-full bg-[#0b57d0] px-7 py-2.5 text-sm font-medium text-white transition hover:bg-[#0842a0]"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#0b57d0] px-7 py-2.5 text-sm font-medium text-white transition hover:bg-[#0842a0] disabled:opacity-50"
                >
                  {submitting
                    ? "Creating Account..."
                    : "Create My CrediFi Account"}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
