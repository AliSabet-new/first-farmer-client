"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, Loader2, Sparkles } from "lucide-react";

import type { BusinessChildProfile, BusinessKind, BusinessShell } from "@/features/businesses/types";
import { useSupplierTrustSummary } from "@/features/trust/api/use-supplier-trust.api";
import {
  buildPrefillByRole,
  buildPrefillShared,
  computeSpecialtyCompletion,
} from "@/features/trust/supplier-specialty-form.shared";
import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type SupplierProfileCompletionPanelProps = {
  businessId: number;
  shell: BusinessShell;
  child?: BusinessChildProfile | null;
  kind?: BusinessKind;
  compact?: boolean;
};

const SUPPLIER_COMPLETE_BENEFITS = [
  "مشاهده درخواست‌های خرید عمومی (RFP)",
  "ثبت پیشنهاد قیمت و رقابت با تأمین‌کنندگان دیگر",
  "نشان سبز «تأمین‌کننده تأییدشده» و اولویت در جستجو",
] as const;

export const SupplierProfileCompletionPanel = ({
  businessId,
  shell: _shell,
  child,
  kind,
  compact = false,
}: SupplierProfileCompletionPanelProps) => {
  const { data: trust, isLoading } = useSupplierTrustSummary(businessId, { kind });
  const completeHref = kind
    ? `/profile/business/${businessId}/complete?kind=${kind}`
    : `/profile/business/${businessId}/complete`;

  const roleSteps = useMemo(
    () => (trust?.specialtyForm?.steps ?? []).filter((step) => step.kind === "role"),
    [trust?.specialtyForm?.steps],
  );

  const shared = useMemo(
    () => buildPrefillShared(trust, child),
    [trust, child],
  );

  const byRole = useMemo(
    () => buildPrefillByRole(trust, roleSteps),
    [trust, roleSteps],
  );

  const specialtyCompletion = useMemo(
    () => computeSpecialtyCompletion(shared, byRole, roleSteps),
    [shared, byRole, roleSteps],
  );

  if (isLoading) {
    return (
      <div
        className={cn(
          "flex justify-center bg-white/80 ring-1 ring-black/[0.04]",
          compact ? "rounded-xl py-2.5" : "rounded-2xl py-8",
        )}
      >
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!trust || (trust.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED) {
    return null;
  }

  if (trust.specialtyReviewStatus === "PENDING") {
    return (
      <div
        className={cn(
          "border border-amber-200 bg-amber-50/90 text-amber-950 ring-1 ring-amber-100",
          compact
            ? "rounded-xl px-3 py-2.5"
            : "rounded-2xl px-4 py-3.5",
        )}
      >
        <div className="flex items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
            <BadgeCheck className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={cn("font-bold", compact ? "text-[12px]" : "text-[13px]")}>
              مدارک در صف بررسی
            </p>
            <p className={cn("text-amber-900/80", compact ? "text-[10.5px] leading-4" : "text-[11px] leading-5")}>
              معمولاً ۱ تا ۳ روز کاری · فقط برای بررسی هویت و تأیید کسب‌وکار
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="space-y-1.5">
        {trust.specialtyRejectReason ? (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-[11px] leading-5 text-orange-900">
            <p className="mb-0.5 text-[10px] font-bold text-orange-700">دلیل رد</p>
            {trust.specialtyRejectReason}
          </div>
        ) : null}
        <Link
          href={completeHref}
          className="block rounded-xl bg-white px-3 py-2.5 ring-1 ring-emerald-100 transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-2">
            <BadgeCheck className="size-4 shrink-0 text-emerald-600" />
            <span className="min-w-0 flex-1 text-[12px] font-semibold text-slate-900">
              {trust.specialtyRejectReason ? "اصلاح و ادامه احراز" : "تکمیل و احراز پروفایل"}
            </span>
            <span className="shrink-0 text-[11px] font-bold tabular-nums text-emerald-700">
              {specialtyCompletion.toLocaleString("fa-IR")}٪
            </span>
            <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground" />
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${specialtyCompletion}%` }}
            />
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {trust.specialtyRejectReason ? (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 px-3.5 py-3 text-[12px] leading-6 text-orange-900">
          {trust.specialtyRejectReason}
        </div>
      ) : null}

      <Link
        href={completeHref}
        className="block rounded-2xl border border-emerald-100 bg-white px-4 py-4 shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.99]"
      >
        <div className="flex items-start gap-2.5">
          <BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[15px] font-bold">تکمیل پروفایل</h2>
              <ChevronLeft className="size-4 shrink-0 text-emerald-600" />
            </div>

            <ul className="mt-3 space-y-2">
              {SUPPLIER_COMPLETE_BENEFITS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[12px] leading-5 text-slate-600"
                >
                  <Sparkles className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3.5">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-emerald-800">پیشرفت تکمیل</span>
                <span className="font-bold tabular-nums text-emerald-700">
                  {specialtyCompletion.toLocaleString("fa-IR")}٪
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-linear-to-l from-emerald-500 to-emerald-600 transition-all duration-500"
                  style={{ width: `${specialtyCompletion}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};
