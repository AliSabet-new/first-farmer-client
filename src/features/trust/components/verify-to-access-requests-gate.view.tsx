"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Check,
  ClipboardList,
  Eye,
  FileCheck2,
  Loader2,
  LockKeyhole,
  MessageSquareQuote,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type VerifyToAccessRequestsGateProps = {
  variant: "supplier" | "service";
  verifyHref?: string;
  trustLevel?: number | null;
  reviewStatus?: string | null;
  rejectReason?: string | null;
  isLoading?: boolean;
  /** When true, show gate even if trustLevel unknown (server said verification required). */
  forceGate?: boolean;
  className?: string;
};

const BENEFITS = {
  supplier: [
    { icon: Eye, label: "دیدن درخواست‌های خرید عمومی" },
    { icon: MessageSquareQuote, label: "ارسال پیشنهاد قیمت" },
    { icon: BadgeCheck, label: "نشان تأمین‌کننده تأییدشده" },
  ],
  service: [
    { icon: Eye, label: "دیدن درخواست‌های خدمات" },
    { icon: MessageSquareQuote, label: "پاسخ به درخواست‌ها" },
    { icon: BadgeCheck, label: "نشان ارائه‌دهنده تأییدشده" },
  ],
} as const;

export const VerifyToAccessRequestsGate = ({
  variant,
  verifyHref,
  trustLevel,
  reviewStatus,
  rejectReason,
  isLoading = false,
  forceGate = false,
  className,
}: VerifyToAccessRequestsGateProps) => {
  const verifiedThreshold = TRUST_LEVEL.VERIFIED;
  const isVerified = (trustLevel ?? TRUST_LEVEL.BASE) >= verifiedThreshold;

  if (isLoading) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-3xl bg-white py-12 ring-1 ring-black/[0.04]",
          className,
        )}
      >
        <Loader2 className="size-5 animate-spin text-emerald-600" />
        <p className="text-[12px] text-slate-500">در حال بررسی وضعیت احراز…</p>
      </div>
    );
  }

  if (isVerified && !forceGate) return null;

  const isPending = reviewStatus === "PENDING";
  const isRejected =
    reviewStatus === "REJECTED" || reviewStatus === "CHANGES_REQUESTED";
  const isLocked = !isPending && !isRejected;

  const stepIndex = isPending ? 1 : isRejected ? 0 : 0;

  const title = isPending
    ? "مدارک شما در حال بررسی است"
    : isRejected
      ? "نیاز به اصلاح مدارک دارید"
      : "احراز هویت برای تأیید کسب‌وکار";

  const subtitle = isPending
    ? "تیم ما مدارک را بررسی می‌کند. بعد از تأیید، این بخش خودکار باز می‌شود."
    : isRejected
      ? "دلیل رد را ببینید، اصلاح کنید و دوباره ارسال کنید."
      : variant === "supplier"
        ? "برای ثبت و تأیید کسب‌وکار و باز شدن درخواست‌های تأمین، اطلاعات هویتی لازم است."
        : "برای ثبت و تأیید کسب‌وکار و باز شدن درخواست‌های خدمات، اطلاعات هویتی لازم است.";

  const ctaLabel = isPending
    ? "پیگیری وضعیت احراز"
    : isRejected
      ? "اصلاح و ارسال مجدد"
      : "شروع احراز هویت";

  const steps = [
    {
      id: "submit",
      label: "ارسال مدارک",
      done: isPending || isVerified,
      current: isLocked || isRejected,
    },
    {
      id: "review",
      label: "بررسی",
      done: isVerified,
      current: isPending,
    },
    {
      id: "unlock",
      label: "باز شدن",
      done: isVerified,
      current: false,
    },
  ] as const;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-3xl bg-white shadow-[0_10px_36px_-20px_rgba(15,23,42,0.28)] ring-1 ring-slate-200/90",
        className,
      )}
      dir="rtl"
      aria-labelledby="verify-gate-title"
    >
      {/* Header band */}
      <div
        className={cn(
          "relative overflow-hidden px-4 pb-4 pt-4",
          isPending
            ? "bg-linear-to-l from-amber-50 via-amber-50/40 to-white"
            : isRejected
              ? "bg-linear-to-l from-orange-50 via-orange-50/30 to-white"
              : "bg-linear-to-l from-emerald-50 via-emerald-50/40 to-white",
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -left-8 -top-10 size-28 rounded-full blur-2xl",
            isPending
              ? "bg-amber-200/50"
              : isRejected
                ? "bg-orange-200/50"
                : "bg-emerald-200/45",
          )}
        />

        <div className="relative flex items-start gap-3">
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md",
              isPending
                ? "bg-amber-500 shadow-amber-500/25"
                : isRejected
                  ? "bg-orange-600 shadow-orange-600/25"
                  : "bg-emerald-700 shadow-emerald-700/25",
            )}
          >
            {isPending ? (
              <ShieldCheck className="size-6" strokeWidth={2.2} />
            ) : isRejected ? (
              <ShieldAlert className="size-6" strokeWidth={2.2} />
            ) : (
              <LockKeyhole className="size-6" strokeWidth={2.2} />
            )}
          </span>

          <div className="min-w-0 flex-1 pt-0.5 text-right">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                  isPending
                    ? "bg-amber-100 text-amber-800"
                    : isRejected
                      ? "bg-orange-100 text-orange-800"
                      : "bg-emerald-100 text-emerald-800",
                )}
              >
                <LockKeyhole className="size-3" strokeWidth={2.5} />
                {isPending
                  ? "در صف بررسی"
                  : isRejected
                    ? "رد شده"
                    : "قفل شده"}
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                {variant === "supplier"
                  ? "درخواست‌های تأمین"
                  : "درخواست‌های خدمات"}
              </span>
            </div>
            <h3
              id="verify-gate-title"
              className="text-[16px] font-black leading-7 text-slate-950"
            >
              {title}
            </h3>
            <p className="mt-1 text-[12px] leading-6 text-slate-600">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Progress steps */}
        <ol className="relative mt-4 grid grid-cols-3 gap-1.5">
          {steps.map((step, index) => {
            const active = step.current || (isRejected && index === stepIndex);
            return (
              <li
                key={step.id}
                className={cn(
                  "rounded-xl px-2 py-2 text-center ring-1",
                  step.done
                    ? "bg-emerald-50 ring-emerald-100"
                    : active
                      ? isPending
                        ? "bg-amber-50 ring-amber-200"
                        : isRejected
                          ? "bg-orange-50 ring-orange-200"
                          : "bg-emerald-50 ring-emerald-200"
                      : "bg-white/70 ring-slate-150 ring-slate-200/80",
                )}
              >
                <span
                  className={cn(
                    "mx-auto mb-1 flex size-6 items-center justify-center rounded-full text-[10px] font-bold",
                    step.done
                      ? "bg-emerald-600 text-white"
                      : active
                        ? isPending
                          ? "bg-amber-500 text-white"
                          : isRejected
                            ? "bg-orange-600 text-white"
                            : "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-400",
                  )}
                >
                  {step.done ? (
                    <Check className="size-3.5" strokeWidth={2.6} />
                  ) : (
                    (index + 1).toLocaleString("fa-IR")
                  )}
                </span>
                <p
                  className={cn(
                    "text-[10px] font-bold leading-4",
                    step.done
                      ? "text-emerald-800"
                      : active
                        ? "text-slate-800"
                        : "text-slate-400",
                  )}
                >
                  {step.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="space-y-3 px-4 py-4">
        {rejectReason?.trim() ? (
          <div className="rounded-2xl border border-orange-200 bg-orange-50 px-3.5 py-3 text-right">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-orange-700">
              <ShieldAlert className="size-3.5" />
              دلیل رد از سوی پشتیبانی
            </p>
            <p className="text-[12.5px] leading-6 text-orange-950">
              {rejectReason.trim()}
            </p>
          </div>
        ) : null}

        {isPending ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-100 bg-amber-50/70 px-3.5 py-3 text-right">
            <FileCheck2 className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <p className="text-[12px] font-bold text-amber-950">
                معمولاً ۱ تا ۳ روز کاری
              </p>
              <p className="mt-0.5 text-[11px] leading-5 text-amber-900/85">
                نیازی به اقدام نیست؛ نتیجه را همین‌جا و با اعلان می‌بینید.
              </p>
            </div>
          </div>
        ) : null}

        {isLocked ? (
          <ul className="space-y-2">
            <li className="px-0.5 text-[11px] font-bold text-slate-500">
              بعد از احراز، این‌ها باز می‌شود:
            </li>
            {BENEFITS[variant].map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-100"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 ring-1 ring-emerald-100">
                  <item.icon className="size-4" strokeWidth={2.2} />
                </span>
                <span className="text-[12.5px] font-semibold text-slate-800">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {verifyHref ? (
          <div className="space-y-2 pt-1">
            <Link
              href={verifyHref}
              className={cn(
                "flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[13px] font-bold text-white transition active:scale-[0.98]",
                isPending
                  ? "bg-amber-600 hover:bg-amber-700"
                  : isRejected
                    ? "bg-orange-600 hover:bg-orange-700"
                    : "bg-emerald-700 hover:bg-emerald-800",
              )}
            >
              {isPending ? (
                <ClipboardList className="size-4" strokeWidth={2.4} />
              ) : (
                <ShieldCheck className="size-4" strokeWidth={2.4} />
              )}
              {ctaLabel}
            </Link>
            {isLocked ? (
              <p className="text-center text-[10.5px] leading-5 text-slate-400">
                {variant === "supplier"
                  ? "این اطلاعات فقط برای بررسی هویت و تأیید درخواست تأمین‌کنندگی شماست و به کاربران دیگر نشان داده نمی‌شود."
                  : "این اطلاعات فقط برای بررسی هویت و تأیید درخواست خدمات‌دهندگی شماست و به کاربران دیگر نشان داده نمی‌شود."}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};
