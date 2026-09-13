import { Lock, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

type ServiceRequestLockBannerProps = {
  providerName?: string | null;
  /** Compact strip for map dock; default is the request-form banner. */
  compact?: boolean;
  className?: string;
};

const initialsFromName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "؟";
  if (parts.length === 1) return parts[0]!.slice(0, 2);
  return `${parts[0]!.slice(0, 1)}${parts[1]!.slice(0, 1)}`;
};

export const ServiceRequestLockBanner = ({
  providerName,
  compact = false,
  className,
}: ServiceRequestLockBannerProps) => {
  const name = providerName?.trim() || null;

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-2xl border border-[#cfe5d4] bg-linear-to-l from-[#edf7f0] to-[#f7fbf8] px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]",
          className,
        )}
        role="status"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#006b2c] text-white shadow-sm">
          <Lock className="size-4" strokeWidth={2.25} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-[#006b2c]/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#14512f]">
              ارسال مستقیم
            </span>
          </div>
          <p className="mt-0.5 truncate text-[13px] font-bold leading-5 text-[#0f2a1a]">
            {name ?? "ارائه‌دهنده انتخاب‌شده"}
          </p>
          <p className="truncate text-[11px] leading-4 text-[#4d6a57]">
            فقط همین نفر درخواست را می‌بیند
          </p>
        </div>
        <ShieldCheck
          className="size-5 shrink-0 text-[#1f7a45]"
          aria-hidden
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-emerald-200/90 bg-linear-to-bl from-emerald-50 via-white to-emerald-50/70 shadow-sm",
        className,
      )}
      role="status"
    >
      <div className="flex items-stretch gap-0">
        <div className="w-1.5 shrink-0 bg-linear-to-b from-emerald-500 to-emerald-700" />
        <div className="flex flex-1 items-start gap-3 px-3.5 py-3.5">
          <div className="relative shrink-0">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-600 text-[13px] font-black text-white shadow-[0_8px_18px_-10px_rgba(5,150,105,0.85)]">
              {name ? initialsFromName(name) : <Lock className="size-5" />}
            </span>
            <span className="absolute -bottom-1 -left-1 flex size-5 items-center justify-center rounded-full border-2 border-white bg-emerald-100 text-emerald-800">
              <Lock className="size-2.5" strokeWidth={2.5} aria-hidden />
            </span>
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <ShieldCheck className="size-3" aria-hidden />
                قفل روی ارائه‌دهنده
              </span>
            </div>
            <p className="mt-1.5 truncate text-[15px] font-bold tracking-tight text-emerald-950">
              {name ?? "خدمات‌دهنده انتخاب‌شده"}
            </p>
            <p className="mt-0.5 text-[12px] leading-6 text-emerald-900/75">
              {name
                ? `این درخواست فقط به «${name}» می‌رسد؛ دیگران آن را نمی‌بینند.`
                : "این درخواست فقط به خدمات‌دهنده انتخاب‌شده می‌رسد؛ دیگران آن را نمی‌بینند."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
