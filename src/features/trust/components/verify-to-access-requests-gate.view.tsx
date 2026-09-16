"use client";

import Link from "next/link";
import {
  BadgeCheck,
  ChevronLeft,
  ClipboardList,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type VerifyToAccessRequestsGateProps = {
  variant: "supplier" | "service";
  verifyHref: string;
  trustLevel?: number | null;
  reviewStatus?: string | null;
  rejectReason?: string | null;
  isLoading?: boolean;
  /** When true, show gate even if trustLevel unknown (server said verification required). */
  forceGate?: boolean;
  className?: string;
};

const SUPPLIER_BENEFITS = [
  "مشاهده درخواست‌های خرید عمومی (RFP)",
  "ثبت پیشنهاد قیمت و رقابت با تأمین‌کنندگان دیگر",
  "نشان سبز «تأمین‌کننده تأییدشده» و اولویت در جستجو",
] as const;

const SERVICE_BENEFITS = [
  "مشاهده درخواست‌های خدمات عمومی در منطقه شما",
  "ارسال پیشنهاد قیمت و پذیرش کار",
  "نشان «خدمات‌دهنده تأییدشده» و اعتماد بیشتر کشاورزان",
] as const;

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

  const benefits = variant === "supplier" ? SUPPLIER_BENEFITS : SERVICE_BENEFITS;
  const isPending = reviewStatus === "PENDING";
  const isRejected =
    reviewStatus === "REJECTED" || reviewStatus === "CHANGES_REQUESTED";

  const title = isPending
    ? "درخواست احراز در حال بررسی است"
    : isRejected
      ? "احراز هویت نیاز به اصلاح دارد"
      : "برای دیدن درخواست‌ها، احراز شوید";

  const subtitle = isPending
    ? variant === "supplier"
      ? "پس از تأیید تیم اول کشاورز، درخواست‌های خرید و امکان ثبت پیشنهاد برای شما فعال می‌شود."
      : "پس از تأیید تیم اول کشاورز، درخواست‌های خدمات و امکان ثبت پیشنهاد برای شما فعال می‌شود."
    : isRejected
      ? "لطفاً مدارک را اصلاح و دوباره ارسال کنید تا بتوانید درخواست‌ها را ببینید و پیشنهاد بدهید."
      : variant === "supplier"
        ? "درخواست‌های خرید عمومی و ثبت پیشنهاد فقط برای تأمین‌کنندگان تأییدشده فعال است. استعلام‌های مستقیم در تب «استعلام‌ها» همچنان در دسترس است."
        : "درخواست‌های خدمات عمومی و ارسال پیشنهاد فقط برای خدمات‌دهندگان تأییدشده فعال است. کارهای جاری و درخواست‌های مستقیم به شما همچنان نمایش داده می‌شود.";

  const ctaLabel = isPending
    ? "مشاهده وضعیت احراز"
    : isRejected
      ? "اصلاح و ارسال مجدد"
      : variant === "supplier"
        ? "شروع احراز هویت"
        : "تکمیل پروفایل برای احراز";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl bg-linear-to-b from-emerald-50/90 via-white to-white shadow-sm ring-1 ring-emerald-100/80",
        className,
      )}
      dir="rtl"
    >
      <div className="relative px-5 pb-5 pt-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-8 -top-10 size-36 rounded-full bg-emerald-200/30 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-6 -right-6 size-28 rounded-full bg-teal-100/40 blur-2xl"
        />

        <div className="relative flex items-start gap-3.5">
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ring-1",
              isPending
                ? "bg-amber-50 text-amber-700 ring-amber-100"
                : isRejected
                  ? "bg-orange-50 text-orange-700 ring-orange-100"
                  : "bg-white text-emerald-700 ring-emerald-100",
            )}
          >
            {isPending ? (
              <ShieldCheck className="size-6" />
            ) : isVerified ? (
              <ClipboardList className="size-6" />
            ) : (
              <LockKeyhole className="size-6" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700/80">
              {variant === "supplier" ? "درخواست‌های تأمین" : "درخواست‌های خدمات"}
            </p>
            <h3 className="mt-0.5 text-[16px] font-bold leading-7 text-slate-900">
              {title}
            </h3>
            <p className="mt-1.5 text-[12px] leading-6 text-slate-600">{subtitle}</p>
          </div>
        </div>

        {rejectReason?.trim() ? (
          <div className="relative mt-4 rounded-2xl border border-orange-200 bg-orange-50/90 px-3.5 py-3 text-[12px] leading-6 text-orange-900">
            {rejectReason.trim()}
          </div>
        ) : null}

        {!isPending ? (
          <ul className="relative mt-4 space-y-2">
            {benefits.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-[12px] leading-5 text-slate-700"
              >
                <Sparkles className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative mt-4 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-3 text-[12px] leading-6 text-amber-900">
            معمولاً بررسی مدارک ۱ تا ۳ روز کاری زمان می‌برد. پس از تأیید، این بخش به‌طور
            خودکار باز می‌شود.
          </div>
        )}

        <Link
          href={verifyHref}
          className={cn(
            "relative mt-5 flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-[13px] font-bold transition active:scale-[0.99]",
            isPending
              ? "bg-amber-600 text-white shadow-sm shadow-amber-200"
              : "bg-emerald-600 text-white shadow-sm shadow-emerald-200",
          )}
        >
          <BadgeCheck className="size-4" />
          <span>{ctaLabel}</span>
          <ChevronLeft className="size-4 opacity-80" />
        </Link>

        <p className="relative mt-3 text-center text-[10px] leading-5 text-slate-400">
          {variant === "supplier"
            ? "پروفایل، فهرست محصول و استعلام‌های مستقیم بدون احراز هم فعال است."
            : "تقویم، کارهای جاری و درخواست‌های مستقیم به شما بدون احراز هم فعال است."}
        </p>
      </div>
    </div>
  );
};
