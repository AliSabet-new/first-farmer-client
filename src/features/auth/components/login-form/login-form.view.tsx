"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Smartphone } from "lucide-react";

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
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: defaultValues ?? { phone: "" },
    disabled,
    mode: "onChange",
  });

  const phone = form.watch("phone");
  const isPhoneValid = isValidIranPhone(phone);
  const isSubmitEnabled = isPhoneValid && !disabled && !form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form
        className={cn("space-y-6", className)}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <div className="flex justify-center gap-2">
          <div className="h-1.5 w-8 rounded-full bg-primary" />
          <div className="h-1.5 w-8 rounded-full bg-muted" />
        </div>

        <div className="space-y-2 text-center">
          <h2 className="text-2xl font-bold text-foreground">ورود با شماره موبایل</h2>
          <p className="text-sm text-muted-foreground">شماره موبایل خود را وارد کنید</p>
        </div>

        <div className="space-y-2.5">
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
                      placeholder="09123456789"
                      className="pl-10 text-center font-mono text-lg tracking-wider"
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

          <p className="px-1 text-center text-xs leading-relaxed text-muted-foreground">
            با ورود به سیستم،{" "}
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
