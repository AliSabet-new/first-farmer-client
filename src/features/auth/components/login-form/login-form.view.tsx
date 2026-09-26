"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Gift, Smartphone, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { normalizeIranPhone, sanitizePhoneInput } from "@/lib/phone";

import { loginSchema } from "@/features/auth/components/login-form/schema";

import type { LoginFormValues } from "@/features/auth/components/login-form/schema";
import type { LoginFormProps } from "@/features/auth/components/login-form/login-form.types";

const isValidIranPhone = (phone: string) => {
  const normalized = normalizeIranPhone(phone);
  return /^0\d{10,12}$/.test(normalized) && normalized.length >= 11;
};

export const LoginForm = ({
  onSubmit,
  disabled = false,
  defaultValues,
  className,
}: LoginFormProps) => {
  const initialReferral = (defaultValues?.referralCode ?? "").trim().toUpperCase();
  const [showReferral, setShowReferral] = useState(Boolean(initialReferral));

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
      referralCode: "",
      ...defaultValues,
      referralCode: initialReferral,
    },
    disabled,
    mode: "onChange",
  });

  const phone = form.watch("phone");
  const referralCode = form.watch("referralCode") ?? "";
  const isPhoneValid = isValidIranPhone(phone);
  const isSubmitEnabled = isPhoneValid && !disabled && !form.formState.isSubmitting;

  const hideReferral = () => {
    setShowReferral(false);
    form.setValue("referralCode", "", { shouldValidate: true, shouldDirty: true });
  };

  return (
    <Form {...form}>
      <form
        className={cn("space-y-5", className)}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <div className="flex justify-center gap-2">
          <div className="h-1.5 w-8 rounded-full bg-primary" />
          <div className="h-1.5 w-8 rounded-full bg-muted" />
        </div>

        <div className="space-y-1.5 text-center">
          <h2 className="text-2xl font-bold text-foreground">ورود با شماره موبایل</h2>
          <p className="text-sm text-muted-foreground">کد تایید به همین شماره پیامک می‌شود</p>
        </div>

        <div className="space-y-3">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem className="gap-1.5">
                <FormLabel>شماره موبایل</FormLabel>
                <FormControl>
                  <div className="relative" dir="ltr">
                    <Smartphone className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="09123456789"
                      className="h-12 pl-10 text-center font-mono text-lg tracking-wider"
                      name={field.name}
                      ref={field.ref}
                      value={field.value}
                      disabled={field.disabled}
                      onBlur={() => {
                        field.onChange(normalizeIranPhone(field.value));
                        field.onBlur();
                      }}
                      onChange={(event) => field.onChange(sanitizePhoneInput(event.target.value))}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <AnimatePresence initial={false} mode="wait">
            {!showReferral ? (
              <motion.div
                key="referral-trigger"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setShowReferral(true)}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border",
                    "bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground transition",
                    "hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800",
                    "disabled:pointer-events-none disabled:opacity-50",
                  )}
                >
                  <Gift className="size-4 text-emerald-600" />
                  <span>کد دعوت دارم</span>
                  <ChevronDown className="size-3.5 opacity-60" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="referral-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <FormField
                  control={form.control}
                  name="referralCode"
                  render={({ field }) => (
                    <FormItem className="gap-1.5 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <FormLabel className="flex items-center gap-1.5 text-emerald-800">
                          <Gift className="size-3.5" />
                          کد دعوت
                        </FormLabel>
                        <button
                          type="button"
                          onClick={hideReferral}
                          className="flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] text-muted-foreground transition hover:bg-white hover:text-foreground"
                          aria-label="بستن کد دعوت"
                        >
                          <X className="size-3.5" />
                          بستن
                        </button>
                      </div>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="text"
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                          autoFocus={!initialReferral}
                          placeholder="مثلاً AB12CD34"
                          className="h-11 border-emerald-200/80 bg-white text-center font-mono text-base tracking-[0.2em] uppercase focus-visible:ring-emerald-500/30"
                          name={field.name}
                          ref={field.ref}
                          value={field.value ?? ""}
                          disabled={field.disabled}
                          onBlur={field.onBlur}
                          onChange={(event) =>
                            field.onChange(
                              event.target.value
                                .toUpperCase()
                                .replace(/[^A-Z0-9]/g, "")
                                .slice(0, 16),
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                      {referralCode ? (
                        <p className="text-center text-[11px] font-medium text-emerald-700">
                          کد «{referralCode}» اعمال می‌شود
                        </p>
                      ) : (
                        <p className="text-[11px] leading-5 text-muted-foreground">
                          اگر دوستتان دعوت کرده، کد را وارد کنید تا هر دو اعتبار تبلیغات بگیرید.
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <p className="px-1 text-center text-xs leading-relaxed text-muted-foreground">
            با ورود،{" "}
            <Link
              href="/rules"
              className="font-medium text-primary underline decoration-primary/30 underline-offset-2 transition-colors hover:decoration-primary"
            >
              قوانین و مقررات
            </Link>{" "}
            را می‌پذیرم.
          </p>
        </div>

        <Button
          type="submit"
          className={cn(
            "group w-full gap-2 rounded-xl px-6 py-4 font-bold transition-colors",
            isSubmitEnabled
              ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90"
              : "bg-muted text-muted-foreground shadow-none hover:bg-muted",
          )}
          size="lg"
          disabled={!isSubmitEnabled}
        >
          <span>دریافت کد تایید</span>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
        </Button>
      </form>
    </Form>
  );
};
