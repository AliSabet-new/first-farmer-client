"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { ArrowRight, Check, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { useVerify } from "@/features/auth/api/verify";
import { otpVerifySchema } from "@/features/auth/components/otp-verify-form/schema";
import type { OtpVerifyFormValues } from "@/features/auth/components/otp-verify-form/schema";
import {
  clearAdminSupportLogin,
  readAdminSupportLogin,
  type AdminSupportLoginPayload,
} from "@/features/admin/user/utils/admin-support-login.utils";
import { useOtpSessionStore } from "@/store/otp-session.store";

const OTP_LENGTH = 6;

export const AdminSupportLoginPage = () => {
  const router = useRouter();
  const { mutate: verify, isPending } = useVerify();
  const { setPhone, setOtpSession, clearAuthSession } = useOtpSessionStore();
  const [payload, setPayload] = useState<AdminSupportLoginPayload | null>(null);
  const [ready, setReady] = useState(false);
  const otpInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<OtpVerifyFormValues>({
    resolver: zodResolver(otpVerifySchema),
    defaultValues: { otp: "" },
    disabled: isPending,
  });

  useEffect(() => {
    const stored = readAdminSupportLogin();
    setPayload(stored);
    setReady(true);
    if (!stored) return;

    if (new Date(stored.expiresAt).getTime() <= Date.now()) {
      clearAdminSupportLogin();
      setPayload(null);
      toast.error("کد منقضی شده — دوباره از صفحه کاربر بسازید");
      return;
    }

    setPhone(stored.phone);
    setOtpSession(stored.otpSession);
    form.setValue("otp", stored.otpCode, { shouldValidate: true });
    window.setTimeout(() => otpInputRef.current?.focus(), 80);
  }, [form, setOtpSession, setPhone]);

  const expiresLabel = useMemo(() => {
    if (!payload?.expiresAt) return null;
    return new Date(payload.expiresAt).toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [payload?.expiresAt]);

  const handleSubmit = (values: OtpVerifyFormValues) => {
    if (!payload?.otpSession) return;
    verify(
      { otpCode: values.otp, otpSession: payload.otpSession },
      {
        onSuccess: (data) => {
          if (data.status !== "success") return;
          clearAdminSupportLogin();
          clearAuthSession();
        },
      },
    );
  };

  if (!ready) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="mx-auto max-w-md space-y-4" dir="rtl">
        <AdminPageHeader
          title="ورود پشتیبانی"
          description="جلسه‌ای آماده نیست. اول از جزئیات کاربر کد بسازید."
        />
        <Button asChild type="button" className="w-full">
          <Link href="/admin/users">رفتن به کاربران</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6" dir="rtl">
      <AdminPageHeader
        title="ورود پشتیبانی (بدون پیامک)"
        description="کد از قبل پر شده — تأیید کنید تا به‌جای کاربر وارد شوید."
        action={
          <Button asChild type="button" variant="ghost" size="sm">
            <Link href="/admin/users">
              <ArrowRight className="size-4" />
              کاربران
            </Link>
          </Button>
        }
      />

      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
        <div className="mb-4 flex items-start gap-2">
          <KeyRound className="mt-0.5 size-4 shrink-0 text-amber-900" />
          <div className="min-w-0 space-y-1 text-[12px] leading-5 text-amber-950">
            <p>
              ورود به‌جای{" "}
              <span className="font-mono font-semibold" dir="ltr">
                {payload.phone}
              </span>
            </p>
            <p className="text-amber-900/80">
              پیامک ارسال نشده. اعتبار تا {expiresLabel}. بعد از ورود، نشست ادمین این تب به
              کاربر تبدیل می‌شود.
            </p>
          </div>
        </div>

        <Form {...form}>
          <form
            className="space-y-5"
            onSubmit={form.handleSubmit(handleSubmit)}
            autoComplete="off"
            noValidate
          >
            <FormField
              control={form.control}
              name="otp"
              render={({ field }) => (
                <FormItem className="items-center">
                  <FormControl>
                    <div className="flex justify-center" dir="ltr">
                      <InputOTP
                        ref={otpInputRef}
                        maxLength={OTP_LENGTH}
                        value={field.value}
                        onChange={field.onChange}
                        onComplete={(value) => {
                          const digits = String(value ?? "").replace(/\D/g, "").slice(0, OTP_LENGTH);
                          field.onChange(digits);
                          if (digits.length === OTP_LENGTH) {
                            void form.handleSubmit(handleSubmit)();
                          }
                        }}
                        disabled={isPending}
                        pattern={REGEXP_ONLY_DIGITS}
                        containerClassName="gap-2"
                      >
                        <InputOTPGroup className="justify-center gap-x-1">
                          {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                            <InputOTPSlot
                              key={index}
                              index={index}
                              className="h-11 w-11 rounded-lg border-2 border-input bg-white text-xl font-bold"
                            />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />

            <div className="flex flex-col gap-2">
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                ورود به‌جای کاربر
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <Button
        type="button"
        variant="ghost"
        className="w-full text-muted-foreground"
        onClick={() => {
          clearAdminSupportLogin();
          clearAuthSession();
          router.push("/admin/users");
        }}
      >
        انصراف و بازگشت
      </Button>
    </div>
  );
};
