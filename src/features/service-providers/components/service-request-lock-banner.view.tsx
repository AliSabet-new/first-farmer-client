import { ShieldCheck, UserRound } from "lucide-react";

import { Image } from "@/components/app-image";
import { cn } from "@/lib/utils";

type ServiceRequestLockBannerProps = {
  providerName?: string | null;
  /** Optional logo / avatar of the selected provider. */
  avatarUrl?: string | null;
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

const ProviderAvatar = ({
  name,
  avatarUrl,
  sizeClass,
  textClass,
}: {
  name: string | null;
  avatarUrl?: string | null;
  sizeClass: string;
  textClass: string;
}) => {
  if (avatarUrl) {
    return (
      <span
        className={cn(
          "relative shrink-0 overflow-hidden rounded-2xl bg-[#edf3eb] ring-1 ring-emerald-950/10",
          sizeClass,
        )}
      >
        <Image
          src={avatarUrl}
          alt=""
          fill
          unoptimized
          className="object-cover"
          sizes="48px"
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-[0_8px_18px_-10px_rgba(5,150,105,0.85)]",
        sizeClass,
        textClass,
      )}
    >
      {name ? (
        <span className="font-black">{initialsFromName(name)}</span>
      ) : (
        <UserRound className="size-5" aria-hidden />
      )}
    </span>
  );
};

export const ServiceRequestLockBanner = ({
  providerName,
  avatarUrl,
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
        <ProviderAvatar
          name={name}
          avatarUrl={avatarUrl}
          sizeClass="size-9 rounded-xl"
          textClass="text-[11px]"
        />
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
          <ProviderAvatar
            name={name}
            avatarUrl={avatarUrl}
            sizeClass="size-11"
            textClass="text-[13px]"
          />

          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <ShieldCheck className="size-3" aria-hidden />
                ارسال مستقیم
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
