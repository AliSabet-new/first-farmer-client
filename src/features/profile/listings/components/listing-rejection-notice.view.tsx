"use client";

import { AlertTriangle } from "lucide-react";

type ListingRejectionNoticeProps = {
  approvalStatus?: string | null;
  reason?: string | null;
  entityLabel: string;
  className?: string;
};

export const ListingRejectionNotice = ({
  approvalStatus,
  reason,
  entityLabel,
  className,
}: ListingRejectionNoticeProps) => {
  if (approvalStatus !== "REJECTED" || !reason?.trim()) return null;

  return (
    <div
      className={`rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 ${className ?? ""}`}
      dir="rtl"
    >
      <div className="flex gap-2.5">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600" />
        <div className="min-w-0 space-y-1">
          <p className="font-semibold">{entityLabel} رد شده است</p>
          <p className="text-xs leading-6 text-red-800/90">{reason.trim()}</p>
          <p className="text-[11px] text-red-700/80">
            پس از اصلاح موارد بالا، با ذخیره مجدد برای بررسی ارسال می‌شود.
          </p>
        </div>
      </div>
    </div>
  );
};
