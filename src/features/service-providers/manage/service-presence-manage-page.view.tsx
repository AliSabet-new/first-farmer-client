"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, MapPin, Radio, WifiOff } from "lucide-react";

import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import {
  useGoOfflineServicePresence,
  usePatchPresenceSharing,
  useUpsertServicePresence,
} from "@/features/service-providers/api/use-service-manage.api";
import { useMyServiceOfferings } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceManageOfferingsPath,
  serviceManageRequestsPath,
} from "@/features/service-providers/service-providers.routes";
import { acquireBestPosition } from "@/features/map/map-geolocation";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const ServicePresenceManagePageView = () => {
  const goBack = useNavigateBack("/profile/business");
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const { data: hub, isLoading: hubLoading } = useMyBusinessHub(isAuthenticated);
  const service = hub?.service ?? null;
  const serviceActive = service?.status === "ACTIVE";

  const liveCategories = useMemo(() => {
    return (service?.categories ?? []).filter(
      (id) =>
        isServiceCategoryPhase0(id) &&
        SERVICE_CATEGORY_CONFIG[id].supportsLivePresence,
    );
  }, [service?.categories]);

  const hasLive = liveCategories.length > 0;

  const offeringsQuery = useMyServiceOfferings(
    isAuthenticated && serviceActive && hasLive,
  );
  const patchSharing = usePatchPresenceSharing();
  const upsertPresence = useUpsertServicePresence();
  const goOffline = useGoOfflineServicePresence();

  const liveOfferings = useMemo(() => {
    const items = offeringsQuery.data ?? [];
    return items.filter(
      (item) =>
        isServiceCategoryPhase0(item.category) &&
        SERVICE_CATEGORY_CONFIG[item.category].supportsLivePresence,
    );
  }, [offeringsQuery.data]);

  const [selectedOfferingId, setSelectedOfferingId] = useState<number | null>(
    null,
  );
  const [sharingEnabled, setSharingEnabled] = useState(false);

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    window.location.replace(
      withReturnQuery("/auth/signin", "/profile/business"),
    );
  }, [isAuthenticated, profileLoading]);

  useEffect(() => {
    setSharingEnabled(Boolean(service?.presenceSharingEnabled));
  }, [service?.presenceSharingEnabled]);

  useEffect(() => {
    if (selectedOfferingId != null) return;
    if (liveOfferings[0]) setSelectedOfferingId(liveOfferings[0].id);
  }, [liveOfferings, selectedOfferingId]);

  const busy =
    patchSharing.isPending ||
    upsertPresence.isPending ||
    goOffline.isPending;

  const sendMyLocation = async () => {
    if (!selectedOfferingId) {
      toast.error("یک خدمت را انتخاب کنید");
      return;
    }
    try {
      const position = await acquireBestPosition();
      await upsertPresence.mutateAsync({
        offeringId: selectedOfferingId,
        latitude: position.latitude,
        longitude: position.longitude,
        status: "AVAILABLE",
      });
    } catch {
      toast.error("دسترسی به موقعیت مکانی ممکن نشد");
    }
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
        className={cn("mx-auto min-h-dvh w-full max-w-md bg-muted/20", MOBILE_FIXED_HEADER_PT)}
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
        className={cn("mx-auto min-h-dvh w-full max-w-md bg-muted/20", MOBILE_FIXED_HEADER_PT)}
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
          {service.businessId ? (
            <Button asChild variant="outline" className="mt-5 rounded-xl">
              <Link href={serviceManageOfferingsPath(service.businessId)}>
                مدیریت خدمات
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-10", MOBILE_FIXED_HEADER_PT)}
      dir="rtl"
    >
      <MobileFixedPageHeader title="حضور روی نقشه" onBack={goBack} />

      <div className="space-y-4 px-4 py-4">
        <Link
          href={serviceManageRequestsPath()}
          className="block rounded-2xl border border-border/70 bg-card px-4 py-3 text-[12px] font-semibold text-foreground shadow-sm"
        >
          درخواست‌های ورودی ←
        </Link>

        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-bold">اشتراک موقعیت زنده</p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                وقتی روشن باشد می‌توانید موقعیت خود را روی نقشه بفرستید.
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

        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm space-y-3">
          <div>
            <Label htmlFor="presence-offering">خدمت برای نمایش روی نقشه</Label>
            {offeringsQuery.isLoading ? (
              <Skeleton className="mt-2 h-10 w-full rounded-xl" />
            ) : liveOfferings.length === 0 ? (
              <p className="mt-2 text-[12px] text-muted-foreground">
                ابتدا یک خدمت پهپاد یا کمباین ثبت کنید.
              </p>
            ) : (
              <select
                id="presence-offering"
                value={selectedOfferingId ?? ""}
                onChange={(e) => setSelectedOfferingId(Number(e.target.value))}
                className="mt-2 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {liveOfferings.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <Button
            type="button"
            className="h-11 w-full rounded-xl"
            disabled={
              busy ||
              !sharingEnabled ||
              !selectedOfferingId ||
              liveOfferings.length === 0
            }
            onClick={() => void sendMyLocation()}
          >
            {upsertPresence.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MapPin className="size-4" />
            )}
            ارسال موقعیت من
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl"
            disabled={busy || !selectedOfferingId}
            onClick={() => {
              if (!selectedOfferingId) return;
              void goOffline.mutateAsync(selectedOfferingId);
            }}
          >
            {goOffline.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <WifiOff className="size-4" />
            )}
            آفلاین شدن از نقشه
          </Button>
        </div>

        {!sharingEnabled ? (
          <p className="px-1 text-center text-[11px] text-muted-foreground">
            برای ارسال موقعیت، اشتراک موقعیت را روشن کنید.
          </p>
        ) : null}
      </div>
    </div>
  );
};
