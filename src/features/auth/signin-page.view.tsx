"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { LoginForm } from "@/features/auth/components/login-form";
import { useLogin } from "@/features/auth/api/login";
import { useOtpSessionStore } from "@/store/otp-session.store";
import {
  captureReferralFromSearch,
  peekStoredReferralCode,
  storeReferralCode,
} from "@/features/referral/api/use-referral.api";

import type { LoginFormValues } from "@/features/auth/components/login-form/schema";

const SignInPageContent = () => {
  const { mutate: login, isPending } = useLogin();
  const { phone, setPhone } = useOtpSessionStore();
  const searchParams = useSearchParams();
  const [referralDefault, setReferralDefault] = useState("");

  useEffect(() => {
    captureReferralFromSearch(searchParams);
    setReferralDefault(peekStoredReferralCode() ?? "");
  }, [searchParams]);

  const handleSubmit = (values: LoginFormValues) => {
    setPhone(values.phone);
    const code = (values.referralCode ?? "").trim().toUpperCase();
    if (code) storeReferralCode(code);
    login({
      phone: values.phone,
      meta: code ? { referralCode: code } : undefined,
    });
  };

  return (
    <div className="relative z-10 w-full min-w-0 max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
      <LoginForm
        key={referralDefault || "empty"}
        onSubmit={handleSubmit}
        disabled={isPending}
        defaultValues={{ phone, referralCode: referralDefault }}
      />
    </div>
  );
};

export const SignInPageView = () => (
  <Suspense fallback={null}>
    <SignInPageContent />
  </Suspense>
);
