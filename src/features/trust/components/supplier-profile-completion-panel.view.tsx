"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, Loader2 } from "lucide-react";

import type { BusinessProfile } from "@/features/businesses/types";
import { useSupplierTrustSummary } from "@/features/trust/api/use-supplier-trust.api";
import {
  buildPrefillByRole,
  buildPrefillShared,
  computeSpecialtyCompletion,
} from "@/features/trust/supplier-specialty-form.shared";
import { TRUST_LEVEL } from "@/features/trust/trust.types";

type SupplierProfileCompletionPanelProps = {
  businessId: number;
  business: BusinessProfile;
};

export const SupplierProfileCompletionPanel = ({
  businessId,
  business,
}: SupplierProfileCompletionPanelProps) => {
  const { data: trust, isLoading } = useSupplierTrustSummary(businessId);
  const completeHref = `/profile/business/${businessId}/complete`;

  const roleSteps = useMemo(
    () => (trust?.specialtyForm?.steps ?? []).filter((step) => step.kind === "role"),
    [trust?.specialtyForm?.steps],
  );

  const shared = useMemo(
    () => buildPrefillShared(trust, business),
    [trust, business],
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
      <div className="flex justify-center rounded-2xl bg-white/80 py-8 ring-1 ring-black/[0.04]">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!trust || (trust.trustLevel ?? TRUST_LEVEL.BASE) >= TRUST_LEVEL.VERIFIED) {
    return null;
  }

  if (trust.specialtyReviewStatus === "PENDING") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-[12px] leading-6 text-amber-900 ring-1 ring-amber-100">
        درخواست تکمیل اطلاعات در حال بررسی است. نتیجه از طریق اعلان اعلام می‌شود.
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
        className="block rounded-3xl border border-emerald-100 bg-white px-4 py-4 shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.99]"
      >
        <div className="flex items-start gap-2.5">
          <BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[15px] font-bold">ارتقای پروفایل تأمین‌کننده</h2>
              <ChevronLeft className="size-4 shrink-0 text-emerald-600" />
            </div>
            <p className="mt-1.5 text-[12px] leading-6 text-muted-foreground">
              با تکمیل اطلاعات تخصصی، نشان «تأمین‌کننده تأییدشده» دریافت کنید و در نتایج جستجو
              بالاتر دیده شوید.
            </p>
            <div className="mt-3">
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
