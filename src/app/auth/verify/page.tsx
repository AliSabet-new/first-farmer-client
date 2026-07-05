"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

import { OtpVerifyForm } from "@/features/auth/components/otp-verify-form";
import { useLogin } from "@/features/auth/api/login";
import { useVerify } from "@/features/auth/api/verify";
import { useAuthIntent } from "@/features/auth/api/login/use-login.util";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { useOtpSessionStore } from "@/store/otp-session.store";

import type { OtpVerifyFormValues } from "@/features/auth/components/otp-verify-form/schema";

const VerifyPageContent = () => {
  const { otpSession, phone } = useOtpSessionStore();
  const router = useRouter();
  const { authIntent } = useAuthIntent();
  const { mutate: verify, isPending: pendingVerify } = useVerify();
  const { mutate: login, isPending: pendingLogin } = useLogin();

  useEffect(() => {
    if (!otpSession) {
      router.push(withReturnQuery("/auth/signin", authIntent));
    }
  }, [otpSession, router, authIntent]);

  const handleSubmit = (values: OtpVerifyFormValues) => {
    verify({ otpCode: values.otp, otpSession });
  };

  const handleEditPhone = () => router.push(withReturnQuery("/auth/signin", authIntent));
  const handleResendCode = () => login({ phone });

  return (
    <div className="relative z-10 w-full min-w-0 max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
      <OtpVerifyForm
        onSubmit={handleSubmit}
        phone={phone}
        disabled={pendingVerify || pendingLogin}
        defaultValues={{ otp: "" }}
        onEditPhone={handleEditPhone}
        onResendCode={handleResendCode}
      />
    </div>
  );
};

const VerifyPage = () => (
  <Suspense fallback={null}>
    <VerifyPageContent />
  </Suspense>
);

export default VerifyPage;
