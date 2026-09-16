"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, Loader2, Sparkles } from "lucide-react";

import { useServiceTrustSummary } from "@/features/trust/api/use-service-trust.api";
import {
  buildServicePrefillShared,
  computeServiceProfileProgress,
  readServiceSpecialtyDraft,
  type ServiceSpecialtyDraft,
} from "@/features/trust/service-specialty-form.shared";
import { TRUST_LEVEL } from "@/features/trust/trust.types";
import { serviceCompletePath } from "@/features/service-providers/service-providers.routes";
import { cn } from "@/lib/utils";

type ServiceProfileCompletionPanelProps = {
  compact?: boolean;
  enabled?: boolean;
};

const SERVICE_COMPLETE_BENEFITS = [
  "مشاهده درخواست‌های خدمات عمومی در منطقه شما",
  "ارسال پیشنهاد قیمت و پذیرش کار",
  "نشان «خدمات‌دهنده تأییدشده» و اعتماد بیشتر کشاورزان",
] as const;

export const ServiceProfileCompletionPanel = ({
  compact = false,
  enabled = true,
}: ServiceProfileCompletionPanelProps) => {
  const { data: trust, isLoading } = useServiceTrustSummary(enabled);
  const completeHref = serviceCompletePath();
  const [draft, setDraft] = useState<ServiceSpecialtyDraft | null>(null);

  useEffect(() => {
    const syncDraft = () => setDraft(readServiceSpecialtyDraft());
    syncDraft();
    window.addEventListener("focus", syncDraft);
    window.addEventListener("pageshow", syncDraft);
    window.addEventListener("visibilitychange", syncDraft);
    window.addEventListener("service-specialty-draft", syncDraft);
    return () => {
      window.removeEventListener("focus", syncDraft);
      window.removeEventListener("pageshow", syncDraft);
      window.removeEventListener("visibilitychange", syncDraft);
      window.removeEventListener("service-specialty-draft", syncDraft);
    };
  }, [trust?.specialtyReviewStatus, trust?.specialtyCompletedAt]);

  const shared = useMemo(
    () => buildServicePrefillShared(trust, draft),
    [trust, draft],
  );

  const progress = useMemo(
    () =>
      computeServiceProfileProgress({
        shared,
        nationalId: draft?.nationalId,
        fatherName: draft?.fatherName,
        documentCount: draft?.documentCount,
        reviewStatus: trust?.specialtyReviewStatus,
      }),
    [shared, draft, trust?.specialtyReviewStatus],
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
          "border border-amber-200 bg-amber-50/80 text-amber-900 ring-1 ring-amber-100",
          compact
            ? "rounded-xl px-3 py-2 text-[11px] leading-5"
            : "rounded-2xl px-4 py-3.5 text-[12px] leading-6",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span>درخواست تکمیل اطلاعات در حال بررسی است.</span>
          <span className="shrink-0 font-bold tabular-nums">۱۰۰٪</span>
        </div>
        {!compact ? (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-amber-100">
            <div className="h-full w-full rounded-full bg-amber-500" />
          </div>
        ) : null}
      </div>
    );
  }

  const toneClass =
    progress.statusTone === "rose"
      ? "text-rose-700"
      : progress.statusTone === "emerald"
        ? "text-emerald-700"
        : progress.statusTone === "amber"
          ? "text-amber-800"
          : "text-emerald-700";

  if (compact) {
    return (
      <div className="space-y-1.5">
        {trust.specialtyRejectReason ? (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-[11px] leading-5 text-orange-900">
            {trust.specialtyRejectReason}
          </div>
        ) : null}
        <Link
          href={completeHref}
          className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 ring-1 ring-black/[0.04] transition active:scale-[0.99]"
        >
          <BadgeCheck className="size-4 shrink-0 text-emerald-600" />
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold">تکمیل پروفایل</span>
            <span className={cn("block text-[10px] font-medium", toneClass)}>
              {progress.statusLabel}
            </span>
          </span>
          <span className={cn("shrink-0 text-[11px] font-bold tabular-nums", toneClass)}>
            {progress.percent.toLocaleString("fa-IR")}٪
          </span>
          <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground" />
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
              {SERVICE_COMPLETE_BENEFITS.map((item) => (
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
                <span className={cn("font-medium", toneClass)}>
                  {progress.statusLabel}
                </span>
                <span className={cn("font-bold tabular-nums", toneClass)}>
                  {progress.percent.toLocaleString("fa-IR")}٪
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    progress.statusTone === "rose"
                      ? "bg-rose-500"
                      : progress.statusTone === "amber"
                        ? "bg-amber-500"
                        : "bg-linear-to-l from-emerald-500 to-emerald-600",
                  )}
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};
