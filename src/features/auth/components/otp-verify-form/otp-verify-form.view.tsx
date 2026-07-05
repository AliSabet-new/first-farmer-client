"use client";

import Link from "next/link";
import { useState } from "react";
import { useTimer } from "use-timer";
import { useForm } from "react-hook-form";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Pencil, Timer } from "lucide-react";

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
import { cn } from "@/lib/utils";

import { otpVerifySchema } from "@/features/auth/components/otp-verify-form/schema";

import type { OtpVerifyFormValues } from "@/features/auth/components/otp-verify-form/schema";
import type { OtpVerifyFormProps } from "@/features/auth/components/otp-verify-form/otp-verify-form.types";

const OTP_LENGTH = 6;

export const OtpVerifyForm = ({
  onSubmit,
  disabled = false,
  defaultValues,
  onEditPhone,
  phone,
  onResendCode,
  className,
}: OtpVerifyFormProps) => {
  const [canResend, setCanResend] = useState(false);
  const { time, reset } = useTimer({
    initialTime: 120,
    endTime: 0,
    onTimeOver() {
      setCanResend(true);
    },
    autostart: true,
    step: 1,
    timerType: "DECREMENTAL",
  });

  const form = useForm<OtpVerifyFormValues>({
    resolver: zodResolver(otpVerifySchema),
    defaultValues: defaultValues ?? { otp: "" },
    disabled,
  });

  const handleResend = () => {
    if (time > 0) return;
    reset();
    setCanResend(false);
    onResendCode?.();
  };

  return (
    <Form {...form}>
      <form
        className={cn("space-y-8", className)}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <div className="mb-5 flex justify-center gap-2">
          <div className="h-1.5 w-8 rounded-full bg-muted" />
          <div className="h-1.5 w-8 rounded-full bg-primary" />
        </div>

        <div className="mb-5 text-center">
          <h2 className="text-2xl font-bold text-foreground">کد تایید را وارد کنید</h2>
          <p className="text-sm text-muted-foreground">کد 6 رقمی به شماره زیر ارسال شد</p>
          {phone ? (
            <p className="mt-3 flex items-center justify-center gap-1.5">
              <span className="font-mono text-sm tracking-widest text-foreground/90 dir-ltr">
                {phone}
              </span>
              {onEditPhone ? (
                <button
                  type="button"
                  aria-label="ویرایش شماره"
                  onClick={onEditPhone}
                  className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                >
                  <Pencil className="size-3.5" />
                </button>
              ) : null}
            </p>
          ) : null}
        </div>

        <FormField
          control={form.control}
          name="otp"
          render={({ field }) => (
            <FormItem className="items-center">
              <FormControl>
                <div className="flex justify-center" dir="ltr">
                  <InputOTP
                    maxLength={OTP_LENGTH}
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                      if (value.length === OTP_LENGTH) {
                        setTimeout(() => form.handleSubmit(onSubmit)(), 0);
                      }
                    }}
                    disabled={disabled}
                    pattern={REGEXP_ONLY_DIGITS}
                    containerClassName="gap-2 sm:gap-3"
                  >
                    <InputOTPGroup className="justify-center gap-x-1">
                      {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                        <InputOTPSlot
                          key={index}
                          index={index}
                          className="h-10 w-10 rounded-lg border-2 border-input bg-background text-xl font-bold shadow-md first:rounded-lg first:border-l last:rounded-lg last:border-r data-[active=true]:border-primary data-[active=true]:shadow-lg data-[active=true]:ring-2 data-[active=true]:ring-primary/30 sm:h-10 sm:w-10 sm:text-2xl dark:bg-input/50"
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

        <div className="flex items-center justify-between text-sm">
          <div className="flex min-w-0 items-center gap-1.5">
            {time > 0 ? (
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Timer className="size-[18px] shrink-0" />
                <span>تلاش مجدد:</span>
                <span className="min-w-[2ch] font-bold text-foreground">{time} ثانیه</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-primary">
                <CheckCircle2 className="size-[18px] shrink-0" />
                <span className="font-medium text-secondary-foreground">دریافت کد جدید</span>
              </span>
            )}
          </div>
          <Button
            type="button"
            variant={disabled || !canResend ? "ghost" : "secondary"}
            size="sm"
            className="disabled:cursor-not-allowed"
            onClick={handleResend}
            disabled={disabled || !canResend}
          >
            ارسال مجدد کد
          </Button>
        </div>

        <Button
          type="submit"
          className="group w-full gap-2 rounded-xl px-6 py-4 font-bold shadow-lg shadow-primary/25"
          size="lg"
          disabled={disabled || form.formState.isSubmitting}
        >
          <span>تایید و ورود</span>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </Button>
      </form>
      <p className="mt-8 text-center text-xs text-muted-foreground">
        با ورود به سیستم،{" "}
        <Link className="underline hover:text-primary" href="/terms-and-conditions">
          قوانین و مقررات
        </Link>{" "}
        را می‌پذیرم.
      </p>
    </Form>
  );
};
