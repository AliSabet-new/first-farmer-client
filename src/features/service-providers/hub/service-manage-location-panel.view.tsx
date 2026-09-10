"use client";

import { useEffect, useState } from "react";
import { Loader2, LocateFixed, MapPin, Radio, WifiOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { acquireBestPosition } from "@/features/map/map-geolocation";
import {
  useGoOfflineServicePresence,
  usePatchPresenceSharing,
  useUpsertServicePresence,
} from "@/features/service-providers/api/use-service-manage.api";
import {
  SERVICE_PRESENCE_STATUS_HINTS,
  SERVICE_PRESENCE_STATUS_LABELS,
  type ServicePresenceStatus,
} from "@/features/service-providers/types";
import { cn } from "@/lib/utils";

const CARD =
  "rounded-2xl bg-white/90 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]";

const STATUS_OPTIONS: Array<{
  id: ServicePresenceStatus;
  label: string;
  hint: string;
  tone: string;
}> = [
  {
    id: "AVAILABLE",
    label: SERVICE_PRESENCE_STATUS_LABELS.AVAILABLE,
    hint: SERVICE_PRESENCE_STATUS_HINTS.AVAILABLE,
    tone: "border-emerald-500/35 bg-emerald-50",
  },
  {
    id: "BUSY",
    label: SERVICE_PRESENCE_STATUS_LABELS.BUSY,
    hint: SERVICE_PRESENCE_STATUS_HINTS.BUSY,
    tone: "border-amber-500/35 bg-amber-50",
  },
  {
    id: "OFFLINE",
    label: SERVICE_PRESENCE_STATUS_LABELS.OFFLINE,
    hint: SERVICE_PRESENCE_STATUS_HINTS.OFFLINE,
    tone: "border-slate-400/35 bg-slate-50",
  },
];

type ServiceManageLocationPanelProps = {
  supportsLivePresence: boolean;
  presenceSharingEnabled: boolean;
  initialLatitude?: number | null;
  initialLongitude?: number | null;
  categoryLabel: string;
};

export const ServiceManageLocationPanel = ({
  supportsLivePresence,
  presenceSharingEnabled,
  initialLatitude,
  initialLongitude,
  categoryLabel,
}: ServiceManageLocationPanelProps) => {
  const patchSharing = usePatchPresenceSharing();
  const upsertPresence = useUpsertServicePresence();
  const goOffline = useGoOfflineServicePresence();

  const [sharingEnabled, setSharingEnabled] = useState(presenceSharingEnabled);
  const [selectedStatus, setSelectedStatus] =
    useState<ServicePresenceStatus>("AVAILABLE");
  const [latitude, setLatitude] = useState<number | undefined>(
    initialLatitude != null && Number.isFinite(Number(initialLatitude))
      ? Number(initialLatitude)
      : undefined,
  );
  const [longitude, setLongitude] = useState<number | undefined>(
    initialLongitude != null && Number.isFinite(Number(initialLongitude))
      ? Number(initialLongitude)
      : undefined,
  );
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    setSharingEnabled(presenceSharingEnabled);
  }, [presenceSharingEnabled]);

  useEffect(() => {
    if (initialLatitude != null && Number.isFinite(Number(initialLatitude))) {
      setLatitude(Number(initialLatitude));
    }
    if (initialLongitude != null && Number.isFinite(Number(initialLongitude))) {
      setLongitude(Number(initialLongitude));
    }
  }, [initialLatitude, initialLongitude]);

  const busy =
    patchSharing.isPending ||
    upsertPresence.isPending ||
    goOffline.isPending ||
    locating;

  const ensureSharing = async () => {
    if (sharingEnabled) return true;
    try {
      await patchSharing.mutateAsync(true);
      setSharingEnabled(true);
      return true;
    } catch {
      return false;
    }
  };

  const savePin = async (
    coords: { latitude: number; longitude: number },
    source: "MANUAL" | "GPS",
    status: ServicePresenceStatus = selectedStatus,
  ) => {
    const nextStatus = status === "OFFLINE" ? "AVAILABLE" : status;
    await upsertPresence.mutateAsync({
      latitude: coords.latitude,
      longitude: coords.longitude,
      status: nextStatus,
      source,
    });
    setLatitude(coords.latitude);
    setLongitude(coords.longitude);
    if (status === "OFFLINE") setSelectedStatus("AVAILABLE");
  };

  const useCurrentLocation = async () => {
    if (!supportsLivePresence) return;
    setLocating(true);
    try {
      const ok = await ensureSharing();
      if (!ok) return;
      const position = await acquireBestPosition();
      await savePin(
        { latitude: position.latitude, longitude: position.longitude },
        "GPS",
      );
    } catch {
      toast.error("دسترسی به موقعیت مکانی ممکن نشد");
    } finally {
      setLocating(false);
    }
  };

  const onMapChange = async (
    coords: { latitude: number; longitude: number } | null,
  ) => {
    if (!coords) return;
    setLatitude(coords.latitude);
    setLongitude(coords.longitude);
    if (!supportsLivePresence) return;
    const ok = await ensureSharing();
    if (!ok) return;
    await savePin(coords, "MANUAL");
  };

  const setStatus = async (status: ServicePresenceStatus) => {
    setSelectedStatus(status);
    if (!supportsLivePresence) return;
    if (status === "OFFLINE") {
      await goOffline.mutateAsync();
      return;
    }
    const ok = await ensureSharing();
    if (!ok) return;
    if (latitude == null || longitude == null) {
      toast.error("ابتدا موقعیت را روی نقشه یا با GPS مشخص کنید");
      return;
    }
    await upsertPresence.mutateAsync({
      latitude,
      longitude,
      status,
      source: "MANUAL",
    });
  };

  if (!supportsLivePresence) {
    return (
      <div className="space-y-3">
        <div className={cn(CARD, "px-3.5 py-3")}>
          <p className="text-[12px] leading-6 text-muted-foreground">
            «{categoryLabel}» موقعیت زنده ندارد. موقعیت دفتر روی پروفایل عمومی
            نمایش داده می‌شود.
          </p>
        </div>
        <div className={cn(CARD, "overflow-hidden p-3")}>
          <ProductMapPicker
            latitude={latitude}
            longitude={longitude}
            markerLabel="دفتر"
            hideHeader
            onChange={() => undefined}
            disabled
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className={cn(CARD, "flex items-start gap-3 px-3.5 py-3")}>
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
          <Radio className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-bold">موقعیت زنده</p>
          <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
            پین را روی نقشه بگذارید یا با GPS تنظیم کنید، سپس وضعیت خود را انتخاب
            کنید.
          </p>
        </div>
      </div>

      <div className={cn(CARD, "p-3.5")}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-bold">اشتراک موقعیت زنده</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              برای دیده شدن روی نقشه استخدام روشن باشد.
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

      <div className={cn(CARD, "space-y-3 overflow-hidden p-3")}>
        <ProductMapPicker
          latitude={latitude}
          longitude={longitude}
          markerLabel="موقعیت من"
          hideHeader
          disabled={busy || !sharingEnabled}
          onChange={(coords) => {
            void onMapChange(coords);
          }}
        />

        <Button
          type="button"
          className="h-11 w-full rounded-xl bg-emerald-700 hover:bg-emerald-800"
          disabled={busy || !sharingEnabled}
          onClick={() => void useCurrentLocation()}
        >
          {locating || upsertPresence.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LocateFixed className="size-4" />
          )}
          استفاده از موقعیت فعلی
        </Button>
      </div>

      <div className={cn(CARD, "space-y-2.5 p-3.5")}>
        <p className="text-[12px] font-semibold text-muted-foreground">وضعیت</p>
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
                    ? option.tone
                    : "border-black/[0.06] bg-white hover:bg-[#f7faf7]",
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

        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl"
          disabled={busy}
          onClick={() => {
            setSelectedStatus("OFFLINE");
            void goOffline.mutateAsync();
          }}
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
          برای مدیریت موقعیت و وضعیت، اشتراک را روشن کنید.
        </p>
      ) : latitude == null || longitude == null ? (
        <p className="flex items-center justify-center gap-1.5 px-1 text-center text-[11px] text-amber-700">
          <MapPin className="size-3.5" />
          هنوز پین روی نقشه ثبت نشده
        </p>
      ) : null}
    </div>
  );
};
