"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";

function RegisterOnboardingContent() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const validRole =
    roleParam === "investor" || roleParam === "borrower" ? roleParam : "";

  return (
    <OnboardingFlow
      initialRole={validRole}
      initialStep={validRole ? 1 : 0}
    />
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center bg-[#f8f9fa] px-4 py-12 text-sm text-[#444746]">
          Loading onboarding...
        </main>
      }
    >
      <RegisterOnboardingContent />
    </Suspense>
  );
}
