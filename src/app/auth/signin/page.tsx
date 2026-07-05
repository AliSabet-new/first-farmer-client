"use client";

import { Suspense } from "react";

import { LoginForm } from "@/features/auth/components/login-form";
import { useLogin } from "@/features/auth/api/login";
import { useOtpSessionStore } from "@/store/otp-session.store";

import type { LoginFormValues } from "@/features/auth/components/login-form/schema";

const SignInPageContent = () => {
  const { mutate: login, isPending } = useLogin();
  const { phone, setPhone } = useOtpSessionStore();

  const handleSubmit = (values: LoginFormValues) => {
    setPhone(values.phone);
    login({ phone: values.phone });
  };

  return (
    <div className="relative z-10 w-full min-w-0 max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
      <LoginForm onSubmit={handleSubmit} disabled={isPending} defaultValues={{ phone }} />
    </div>
  );
};

const SignInPage = () => (
  <Suspense fallback={null}>
    <SignInPageContent />
  </Suspense>
);

export default SignInPage;
