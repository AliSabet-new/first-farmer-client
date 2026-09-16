"use client";

import { ClipboardList, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";

import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type VerifyToAccessRequestsGateProps = {
  variant: "supplier" | "service";
  /** Kept for callers; CTA button removed from the locked card. */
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
          "flex justify-center rounded-2xl bg-white py-12 ring-1 ring-black/[0.04]",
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
    ? "درخواست احراز در حال بررسی است"
    : isRejected
      ? "احراز هویت نیاز به اصلاح دارد"
      : "برای دیدن درخواست‌ها، لطفا پروفایل خود را تکمیل کنید.";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-emerald-100/80 bg-white shadow-sm",
        className,
      )}
      dir="rtl"
    >
      <div className="px-4 py-4">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
              isPending
                ? "bg-amber-50 text-amber-700 ring-amber-100"
                : isRejected
                  ? "bg-orange-50 text-orange-700 ring-orange-100"
                  : "bg-emerald-50 text-emerald-700 ring-emerald-100",
            )}
          >
            {isPending ? (
              <ShieldCheck className="size-5" />
            ) : isVerified ? (
              <ClipboardList className="size-5" />
            ) : (
              <LockKeyhole className="size-5" />
            )}
          </span>

          <div className="min-w-0 flex-1 pt-0.5">
            <p className="text-[10px] font-semibold text-emerald-700/80">
              {variant === "supplier"
                ? "درخواست‌های تأمین"
                : "درخواست‌های خدمات"}
            </p>
            <h3 className="mt-0.5 text-[14px] font-bold leading-6 text-slate-900">
              {title}
            </h3>
          </div>
        </div>

        {rejectReason?.trim() ? (
          <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50/90 px-3 py-2.5 text-[12px] leading-6 text-orange-900">
            {rejectReason.trim()}
          </div>
        ) : null}

        {isPending ? (
          <p className="mt-3 border-t border-amber-100 pt-3 text-[12px] leading-6 text-amber-900/90">
            معمولاً بررسی مدارک ۱ تا ۳ روز کاری زمان می‌برد. پس از تأیید، این
            بخش به‌طور خودکار باز می‌شود.
          </p>
        ) : null}
      </div>
    </div>
  );
};
