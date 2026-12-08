export const ONBOARDING_STORAGE_KEY = "credifi_onboarding_draft_v1";

export const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Singapore",
  "United Arab Emirates",
  "Germany",
  "France",
  "Switzerland",
  "India",
  "Other",
];

export const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "SGD", "AED"];

export const CUSTOMER_TYPES = [
  { id: "individual", label: "Individual" },
  { id: "company", label: "Company" },
  { id: "institution", label: "Institution" },
];

export const INVESTOR_EXPERIENCE_OPTIONS = [
  {
    value: "Beginner",
    title: "Beginner",
    desc: "I'm exploring investment opportunities.",
  },
  {
    value: "Intermediate",
    title: "Intermediate",
    desc: "I have invested in financial products before.",
  },
  {
    value: "Experienced",
    title: "Experienced",
    desc: "I regularly invest in private markets.",
  },
  {
    value: "Institutional",
    title: "Institutional",
    desc: "I represent an investment organization.",
  },
];

export const INVESTOR_INTEREST_OPTIONS = [
  "Real Estate Debt",
  "Commercial Property Loans",
  "Residential Property Loans",
  "Multifamily Property Loans",
  "Private Credit",
  "All Available Opportunities",
];

export const INVESTOR_RANGE_OPTIONS = [
  "$100 - $1,000",
  "$1,000 - $5,000",
  "$5,000 - $25,000",
  "$25,000 - $100,000",
  "Above $100,000",
  "Not Decided Yet",
];

export const INVESTOR_DURATION_OPTIONS = [
  "Less than 12 months",
  "12-18 months",
  "18-24 months",
  "More than 24 months",
  "Flexible",
];

export const INVESTOR_OBJECTIVE_OPTIONS = [
  "Regular Income",
  "Long-Term Wealth Creation",
  "Portfolio Diversification",
  "Exploring Private Credit",
  "Other",
];

export const INVESTOR_RISK_OPTIONS = [
  "Conservative",
  "Moderate",
  "High",
  "Not Sure Yet",
];

export const BORROWER_DESIGNATION_OPTIONS = [
  "Founder",
  "Owner",
  "Director",
  "Managing Partner",
  "Authorized Representative",
  "Other",
];

export const BORROWER_FINANCING_PURPOSES = [
  "Real Estate Acquisition",
  "Property Development",
  "Bridge Financing",
  "Commercial Property Financing",
  "Refinancing",
  "Business Expansion",
  "Other",
];

export const BORROWER_FUNDING_REQUIREMENTS = [
  "Below $100,000",
  "$100,000 - $500,000",
  "$500,000 - $1 Million",
  "$1 Million - $5 Million",
  "Above $5 Million",
];

export const BORROWER_PROPERTY_TYPES = [
  "Residential",
  "Multifamily",
  "Commercial",
  "Industrial",
  "Mixed-Use",
  "Land",
  "Other",
];

export const BORROWER_LOAN_DURATIONS = [
  "6-12 Months",
  "12-18 Months",
  "18-24 Months",
  "24-36 Months",
  "Other",
];

export const BORROWER_FUNDING_TIMELINES = [
  "Immediately",
  "Within 30 Days",
  "Within 3 Months",
  "More than 3 Months",
];

export function createInitialOnboardingState(initialRole = "") {
  return {
    role: initialRole === "investor" || initialRole === "borrower" ? initialRole : "",
    basic: {
      name: "",
      email: "",
      phone: "",
      countryOfResidence: "United States",
      customerType: "individual",
      password: "",
      confirmPassword: "",
      legalCompanyName: "",
      registrationCountry: "United States",
      businessEmail: "",
      designation: "",
    },
    investor: {
      investmentExperience: "",
      investmentInterests: [],
      investmentRange: "",
      preferredDuration: "",
      investmentObjectives: [],
      otherObjective: "",
      riskPreference: "",
      referralSource: "",
      referralCode: "",
      additionalComments: "",
    },
    borrower: {
      companyName: "",
      registrationCountry: "United States",
      designation: "Founder",
      financingPurpose: "",
      fundingRequirement: "",
      projectDescription: "",
      propertyCountry: "United States",
      propertyState: "",
      propertyCity: "",
      propertyAddress: "",
      propertyType: "",
      estimatedPropertyValueAmount: "",
      estimatedPropertyValueCurrency: "USD",
      existingEquityAmount: "",
      existingEquityCurrency: "USD",
      existingEquityNotDetermined: false,
      preferredLoanDuration: "",
      fundingTimeline: "",
      existingLiabilities: "",
      previousFundraisingExperience: "",
      referralSource: "",
      referralCode: "",
      additionalComments: "",
    },
    consents: {
      termsAccepted: false,
      privacyAccepted: false,
      marketingOptIn: false,
    },
  };
}

export function saveOnboardingDraft(step, data) {
  if (typeof window === "undefined") return;
  try {
    const safePayload = {
      step,
      role: data.role,
      basic: { ...data.basic, password: "", confirmPassword: "" },
      investor: data.investor,
      borrower: data.borrower,
      consents: data.consents,
    };
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Ignore storage errors
  }
}

export function loadOnboardingDraft() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function clearOnboardingDraft() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
