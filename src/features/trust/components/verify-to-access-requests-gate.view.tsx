"use client";

import Link from "next/link";
import {
  ClipboardList,
  Loader2,
  LockKeyhole,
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
          "flex justify-center rounded-3xl bg-white py-14 ring-1 ring-black/[0.04]",
          className,
        )}
      >
        <Loader2 className="size-5 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (isVerified && !forceGate) return null;

  const isPending = reviewStatus === "PENDING";
  const isRejected =
    reviewStatus === "REJECTED" || reviewStatus === "CHANGES_REQUESTED";

  const title = isPending
    ? "احراز هویت در صف بررسی است"
    : isRejected
      ? "احراز هویت نیاز به اصلاح دارد"
      : "درخواست‌ها قفل است";

  const subtitle = isPending
    ? "بعد از تأیید مدارک، این بخش خودکار باز می‌شود."
    : isRejected
      ? "مدارک را اصلاح کنید تا دوباره درخواست‌ها را ببینید."
      : variant === "supplier"
        ? "برای دیدن و پاسخ به درخواست‌های تأمین، پروفایل خود را تکمیل و احراز کنید."
        : "برای دیدن و پاسخ به درخواست‌های خدمات، پروفایل خود را تکمیل و احراز کنید.";

  const ctaLabel = isPending
    ? "مشاهده وضعیت احراز"
    : isRejected
      ? "اصلاح و ارسال مجدد"
      : "تکمیل و احراز پروفایل";

  const tone = isPending
    ? {
        shell: "from-amber-50 via-white to-orange-50/40 ring-amber-200/70",
        badge: "bg-amber-500 text-white",
        icon: "bg-amber-500 text-white shadow-[0_10px_28px_rgba(245,158,11,0.45)]",
        cta: "bg-amber-600 hover:bg-amber-700",
        ghost: "border-amber-100/80 bg-amber-50/50",
      }
    : isRejected
      ? {
          shell: "from-orange-50 via-white to-rose-50/30 ring-orange-200/80",
          badge: "bg-orange-600 text-white",
          icon: "bg-orange-600 text-white shadow-[0_10px_28px_rgba(234,88,12,0.4)]",
          cta: "bg-orange-600 hover:bg-orange-700",
          ghost: "border-orange-100/80 bg-orange-50/40",
        }
      : {
          shell: "from-emerald-50 via-white to-teal-50/30 ring-emerald-200/80",
          badge: "bg-emerald-700 text-white",
          icon: "bg-emerald-700 text-white shadow-[0_10px_28px_rgba(4,120,87,0.4)]",
          cta: "bg-emerald-700 hover:bg-emerald-800",
          ghost: "border-emerald-100/80 bg-emerald-50/40",
        };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl bg-linear-to-b ring-1",
        tone.shell,
        className,
      )}
      dir="rtl"
    >
      {/* Ghost request cards — show there is content behind the lock */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-3 top-3 space-y-2 opacity-40 blur-[2px]"
      >
        {[0, 1].map((i) => (
          <div
            key={i}
            className={cn(
              "rounded-2xl border px-3 py-3",
              tone.ghost,
            )}
          >
            <div className="mb-2 h-2.5 w-2/3 rounded-full bg-slate-300/70" />
            <div className="mb-1.5 h-2 w-full rounded-full bg-slate-200/80" />
            <div className="h-2 w-4/5 rounded-full bg-slate-200/70" />
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center px-5 pb-5 pt-8 text-center">
        <span
          className={cn(
            "mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide",
            tone.badge,
          )}
        >
          <LockKeyhole className="size-3.5" strokeWidth={2.5} />
          {isPending ? "در حال بررسی" : isRejected ? "نیاز به اصلاح" : "قفل شده"}
        </span>

        <span
          className={cn(
            "mb-4 flex size-16 items-center justify-center rounded-2xl",
            tone.icon,
          )}
        >
          {isPending ? (
            <ShieldCheck className="size-8" strokeWidth={2.2} />
          ) : isRejected ? (
            <ShieldAlert className="size-8" strokeWidth={2.2} />
          ) : (
            <LockKeyhole className="size-8" strokeWidth={2.2} />
          )}
        </span>

        <p className="text-[11px] font-semibold text-slate-500">
          {variant === "supplier" ? "درخواست‌های تأمین" : "درخواست‌های خدمات"}
        </p>
        <h3 className="mt-1 text-[18px] font-black leading-8 text-slate-950">
          {title}
        </h3>
        <p className="mt-1.5 max-w-[18rem] text-[12.5px] leading-6 text-slate-600">
          {subtitle}
        </p>

        {rejectReason?.trim() ? (
          <div className="mt-4 w-full rounded-2xl border border-orange-200 bg-orange-50 px-3.5 py-3 text-right text-[12px] leading-6 text-orange-950">
            <p className="mb-1 text-[10px] font-bold text-orange-700">
              دلیل رد
            </p>
            {rejectReason.trim()}
          </div>
        ) : null}

        {isPending ? (
          <p className="mt-3 max-w-[18rem] text-[11px] leading-5 text-amber-800/90">
            معمولاً بررسی مدارک ۱ تا ۳ روز کاری زمان می‌برد.
          </p>
        ) : null}

        {verifyHref ? (
          <Link
            href={verifyHref}
            className={cn(
              "mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[13px] font-bold text-white transition active:scale-[0.98]",
              tone.cta,
            )}
          >
            {isPending ? (
              <ClipboardList className="size-4" strokeWidth={2.4} />
            ) : (
              <ShieldCheck className="size-4" strokeWidth={2.4} />
            )}
            {ctaLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
};
