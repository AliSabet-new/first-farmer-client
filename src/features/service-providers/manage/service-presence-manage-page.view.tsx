"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, MapPin, Radio, WifiOff } from "lucide-react";

import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  useGoOfflineServicePresence,
  usePatchPresenceSharing,
  useUpsertServicePresence,
} from "@/features/service-providers/api/use-service-manage.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  SERVICE_PROVIDERS_HUB_PATH,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRESENCE_STATUS_HINTS,
  SERVICE_PRESENCE_STATUS_LABELS,
  type ServicePresenceStatus,
} from "@/features/service-providers/types";
import { acquireBestPosition } from "@/features/map/map-geolocation";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const STATUS_OPTIONS: Array<{
  id: ServicePresenceStatus;
  label: string;
  hint: string;
}> = [
  {
    id: "AVAILABLE",
    label: SERVICE_PRESENCE_STATUS_LABELS.AVAILABLE,
    hint: SERVICE_PRESENCE_STATUS_HINTS.AVAILABLE,
  },
  {
    id: "BUSY",
    label: SERVICE_PRESENCE_STATUS_LABELS.BUSY,
    hint: SERVICE_PRESENCE_STATUS_HINTS.BUSY,
  },
  {
    id: "OFFLINE",
    label: SERVICE_PRESENCE_STATUS_LABELS.OFFLINE,
    hint: SERVICE_PRESENCE_STATUS_HINTS.OFFLINE,
  },
];

export const ServicePresenceManagePageView = () => {
  const searchParams = useSearchParams();
  const categoryFromQuery = isServiceCategoryPhase0(
    searchParams.get("category") ?? "",
  )
    ? (searchParams.get("category") as ServiceCategoryPhase0)
    : null;
  const goBack = useNavigateBack(
    categoryFromQuery
      ? serviceManagePath(categoryFromQuery)
      : PROFILE_SERVICE_PATH,
  );
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const { data: hub, isLoading: hubLoading } = useMyBusinessHub(isAuthenticated);
  const service = hub?.service ?? null;
  const serviceActive = service?.status === "ACTIVE";

  const liveCategories = useMemo(
    () =>
      (service?.categories ?? []).filter(
        (id) =>
          isServiceCategoryPhase0(id) &&
          SERVICE_CATEGORY_CONFIG[id].supportsLivePresence,
      ),
    [service?.categories],
  );
  const hasLive = liveCategories.length > 0;

  const patchSharing = usePatchPresenceSharing();
  const upsertPresence = useUpsertServicePresence();
  const goOffline = useGoOfflineServicePresence();

  const [sharingEnabled, setSharingEnabled] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<ServicePresenceStatus>("AVAILABLE");
  const [hasStoredPin, setHasStoredPin] = useState(false);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    window.location.replace(
      withReturnQuery("/auth/signin", "/me/service/presence"),
    );
  }, [isAuthenticated, profileLoading]);

  useEffect(() => {
    setSharingEnabled(Boolean(service?.presenceSharingEnabled));
  }, [service?.presenceSharingEnabled]);

  const busy =
    patchSharing.isPending ||
    upsertPresence.isPending ||
    goOffline.isPending;

  const sendMyLocation = async () => {
    try {
      const position = await acquireBestPosition();
      await upsertPresence.mutateAsync({
        latitude: position.latitude,
        longitude: position.longitude,
        status: selectedStatus === "OFFLINE" ? "AVAILABLE" : selectedStatus,
        source: "GPS",
      });
      setHasStoredPin(true);
      if (selectedStatus === "OFFLINE") setSelectedStatus("AVAILABLE");
    } catch {
      toast.error("دسترسی به موقعیت مکانی ممکن نشد");
    }
  };

  const setStatus = async (status: ServicePresenceStatus) => {
    setSelectedStatus(status);
    if (status === "OFFLINE") {
      await goOffline.mutateAsync();
      return;
    }
    if (!hasStoredPin) {
      toast.error("ابتدا موقعیت خود را با GPS ارسال کنید");
      return;
    }
    await upsertPresence.mutateAsync({ status, source: "MANUAL" });
  };

  if (profileLoading || !isAuthenticated || hubLoading) {
    return (
      <div className="mx-auto max-w-md space-y-3 p-4" dir="rtl">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (!serviceActive) {
    return (
      <div
        className={cn(
          "mx-auto min-h-dvh w-full max-w-md bg-muted/20",
          MOBILE_FIXED_HEADER_PT,
        )}
        dir="rtl"
      >
        <MobileFixedPageHeader title="حضور روی نقشه" onBack={goBack} />
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] font-medium">پروفایل خدمات‌دهنده فعال نیست</p>
          <Button asChild className="mt-5 rounded-xl">
            <Link href={SERVICE_PROVIDERS_HUB_PATH}>خدمات‌دهندگان</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!hasLive) {
    return (
      <div
        className={cn(
          "mx-auto min-h-dvh w-full max-w-md bg-muted/20",
          MOBILE_FIXED_HEADER_PT,
        )}
        dir="rtl"
      >
        <MobileFixedPageHeader title="حضور روی نقشه" onBack={goBack} />
        <div className="px-4 py-8 text-center">
          <Radio className="mx-auto size-8 text-muted-foreground/40" />
          <p className="mt-3 text-[13px] font-medium">
            دسته‌های شما نیاز به حضور زنده ندارند
          </p>
          <p className="mt-2 text-[12px] leading-6 text-muted-foreground">
            حضور زنده فقط برای پهپاد و کمباین فعال است.
          </p>
          <Button asChild variant="outline" className="mt-5 rounded-xl">
            <Link href={PROFILE_SERVICE_PATH}>خدمات من</Link>
          </Button>
        </div>
      </div>
    );
  }

  const liveLabels = liveCategories
    .map((id) =>
      isServiceCategoryPhase0(id)
        ? SERVICE_CATEGORY_CONFIG[id].shortLabelFa
        : id,
    )
    .join(" · ");

  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-10",
        MOBILE_FIXED_HEADER_PT,
      )}
      dir="rtl"
    >
      <MobileFixedPageHeader title="حضور روی نقشه" onBack={goBack} />

      <div className="space-y-4 px-4 py-4">
        <p className="rounded-2xl border border-border/70 bg-card px-4 py-3 text-[12px] leading-6 text-muted-foreground shadow-sm">
          برای {liveLabels}: پین اصلی از موقعیت پروفایل است. موقعیت زنده فقط برای
          جابه‌جایی لحظه‌ای اختیاری است.
        </p>

        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-bold">اشتراک موقعیت زنده</p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                با روشن کردن، می‌توانید وضعیت و موقعیت لحظه‌ای را به‌روز کنید.
              </p>
            </div>
            <Switch
              checked={sharingEnabled}
              disabled={busy}
              onCheckedChange={(checked) => {
                setSharingEnabled(checked);
                void patchSharing.mutateAsync(checked).catch(() => {
                  setSharingEnabled(!checked);
                });
              }}
            />
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="space-y-2">
            <p className="text-[12px] font-semibold">وضعیت</p>
            <div className="grid gap-2">
              {STATUS_OPTIONS.map((option) => {
                const active = selectedStatus === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={busy || !sharingEnabled}
                    onClick={() => void setStatus(option.id)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-right transition",
                      active
                        ? "border-primary/40 bg-primary/10"
                        : "border-border bg-background",
                      (busy || !sharingEnabled) && "opacity-50",
                    )}
                  >
                    <p className="text-[13px] font-bold">{option.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {option.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            type="button"
            className="h-11 w-full rounded-xl"
            disabled={busy || !sharingEnabled}
            onClick={() => void sendMyLocation()}
          >
            {upsertPresence.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MapPin className="size-4" />
            )}
            ارسال موقعیت GPS من
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl"
            disabled={busy}
            onClick={() => void goOffline.mutateAsync()}
          >
            {goOffline.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <WifiOff className="size-4" />
            )}
            پنهان شدن از نقشه
          </Button>
        </div>

        {!sharingEnabled ? (
          <p className="px-1 text-center text-[11px] text-muted-foreground">
            برای مدیریت حضور، اشتراک موقعیت را روشن کنید.
          </p>
        ) : null}
      </div>
    </div>
  );
};
