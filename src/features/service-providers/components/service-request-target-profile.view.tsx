"use client";

import Link from "next/link";
import { BadgeCheck, ChevronLeft, MapPin, UserRound } from "lucide-react";

import { Image } from "@/components/app-image";
import { Skeleton } from "@/components/ui/skeleton";
import { useServiceProviderById } from "@/features/service-providers/api/use-service-providers.api";
import { serviceProviderPublicPath } from "@/features/service-providers/service-providers.routes";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

type ServiceRequestTargetProfileProps = {
  serviceProfileId: number;
  fallbackName?: string | null;
  className?: string;
};

export const ServiceRequestTargetProfile = ({
  serviceProfileId,
  fallbackName,
  className,
}: ServiceRequestTargetProfileProps) => {
  const { data, isLoading } = useServiceProviderById(serviceProfileId);
  const isGreenhouse = (data?.categories ?? []).includes("GREENHOUSE");
  const name =
    data?.displayName?.trim() ||
    data?.name?.trim() ||
    fallbackName?.trim() ||
    (isGreenhouse ? "گلخانه انتخاب‌شده" : "خدمات‌دهنده انتخاب‌شده");
  const avatarUrl = resolveStorageUrl(
    data?.logoUrl ?? data?.media?.logoUrl ?? data?.coverUrl ?? null,
  );
  const isVerified = (data?.trustLevel ?? 1) >= 2;
  const location = [data?.cityName, data?.provinceName].filter(Boolean).join("، ");
  const href = data?.slug ? serviceProviderPublicPath(data.slug) : null;

  if (isLoading && !fallbackName) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm",
          className,
        )}
      >
        <Skeleton className="size-14 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    );
  }

  const inner = (
    <>
      <span
        className={cn(
          "relative size-14 shrink-0 overflow-hidden rounded-2xl bg-[#edf3eb]",
          isVerified ? "ring-2 ring-primary/25" : "ring-1 ring-[#e5eae6]",
        )}
      >
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            fill
            unoptimized
            className="object-cover"
            sizes="56px"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-primary/10 text-primary">
            <UserRound className="size-6" aria-hidden />
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[15px] font-bold text-foreground">
            {name}
          </span>
          {isVerified ? (
            <BadgeCheck
              className="size-4 shrink-0 text-primary"
              aria-label={isGreenhouse ? "هویت تأیید شده" : "تأیید شده"}
            />
          ) : null}
        </span>
        {location ? (
          <span className="mt-1 flex items-center gap-1 text-[12px] text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 opacity-70" />
            <span className="truncate">{location}</span>
          </span>
        ) : (
          <span className="mt-1 block text-[12px] text-muted-foreground">
            {isGreenhouse
              ? "درخواست فقط برای این گلخانه ارسال می‌شود"
              : "درخواست فقط برای این خدمات‌دهنده ارسال می‌شود"}
          </span>
        )}
      </span>

      {href ? (
        <ChevronLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm transition active:bg-muted/40",
          className,
        )}
      >
        {inner}
      </Link>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm",
        className,
      )}
      role="status"
    >
      {inner}
    </div>
  );
};
