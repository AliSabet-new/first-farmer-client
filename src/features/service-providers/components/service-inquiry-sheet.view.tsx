"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { useCreateServiceJob } from "@/features/service-providers/api/use-service-jobs.api";
import { useServicePublicAvailability } from "@/features/service-providers/api/use-service-providers.api";
import { ServiceAvailabilityCalendar } from "@/features/service-providers/components/service-availability-calendar.view";
import {
  jalaliDayEndExclusiveIso,
  jalaliDayStartIso,
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import { serviceJobDetailPath } from "@/features/service-providers/service-providers.routes";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

export type ServiceInquirySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: ServiceCategoryPhase0;
  serviceProfileId: number;
  providerName: string;
  returnPath?: string;
  initialFrom?: JalaliYmd | null;
  initialTo?: JalaliYmd | null;
};

export const ServiceInquirySheet = ({
  open,
  onOpenChange,
  category,
  serviceProfileId,
  providerName,
  returnPath,
  initialFrom = null,
  initialTo = null,
}: ServiceInquirySheetProps) => {
  const router = useRouter();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const createJob = useCreateServiceJob();
  const config = SERVICE_CATEGORY_CONFIG[category];
  const mapRequired = config.locationPolicy === "LIVE";

  const [description, setDescription] = useState("");
  const [areaHectare, setAreaHectare] = useState("");
  const [rangeFrom, setRangeFrom] = useState<JalaliYmd | null>(null);
  const [rangeTo, setRangeTo] = useState<JalaliYmd | null>(null);
  const [latitude, setLatitude] = useState<number | undefined>();
  const [longitude, setLongitude] = useState<number | undefined>();
  const [error, setError] = useState<string | null>(null);

  const availabilityQuery = useServicePublicAvailability(
    serviceProfileId,
    undefined,
    open && serviceProfileId > 0,
  );

  const calendarSlots = useMemo(
    () => availabilityQuery.data?.data ?? [],
    [availabilityQuery.data?.data],
  );
  const outages = useMemo(() => {
    const list = availabilityQuery.data?.outages;
    if (Array.isArray(list) && list.length > 0) return list;
    const active = availabilityQuery.data?.activeOutage;
    return active ? [active] : [];
  }, [availabilityQuery.data?.outages, availabilityQuery.data?.activeOutage]);

  useEffect(() => {
    if (!open) return;
    setDescription("");
    setAreaHectare("");
    setRangeFrom(initialFrom);
    setRangeTo(initialTo);
    setLatitude(undefined);
    setLongitude(undefined);
    setError(null);
  }, [open, initialFrom, initialTo, serviceProfileId]);

  useEffect(() => {
    if (!open || profileLoading) return;
    if (profile?.id) return;
    const back =
      returnPath ??
      (typeof window !== "undefined" ? window.location.pathname : "/");
    window.location.assign(withReturnQuery("/auth/signin", back));
  }, [open, profile?.id, profileLoading, returnPath]);

  const canSend =
    Boolean(description.trim().length >= 3) &&
    Boolean(rangeFrom && rangeTo) &&
    serviceProfileId > 0 &&
    (!mapRequired || (latitude != null && longitude != null)) &&
    !createJob.isPending;

  const handleSubmit = () => {
    setError(null);
    if (!rangeFrom || !rangeTo) {
      setError("بازه زمانی را از تقویم انتخاب کنید");
      return;
    }
    if (description.trim().length < 3) {
      setError("شرح استعلام را بنویسید");
      return;
    }
    if (mapRequired && (latitude == null || longitude == null)) {
      setError("موقعیت محل کار روی نقشه الزامی است");
      return;
    }

    const title = `استعلام خدمت از ${providerName.trim() || config.shortLabelFa}`;

    createJob.mutate(
      {
        category,
        kind: "DIRECT_INQUIRY",
        targetServiceProfileId: serviceProfileId,
        title,
        description: description.trim(),
        jobLatitude: latitude,
        jobLongitude: longitude,
        windowFrom: jalaliDayStartIso(rangeFrom),
        windowTo: jalaliDayEndExclusiveIso(rangeTo),
        areaHectare: areaHectare ? Number(areaHectare) : undefined,
      },
      {
        onSuccess: (data) => {
          onOpenChange(false);
          if (data?.id) {
            router.push(serviceJobDetailPath(data.id));
          }
        },
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto flex h-[92dvh] max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0"
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-border/70 px-3 py-2.5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بستن"
          >
            <X className="size-5" />
          </button>
          <h2 className="min-w-0 flex-1 text-center text-[15px] font-bold">
            استعلام خدمت
          </h2>
          <div className="size-9 shrink-0" aria-hidden />
        </header>

        <div className="shrink-0 border-b border-border/60 bg-emerald-50/80 px-4 py-2.5 text-[13px] text-muted-foreground">
          فقط برای{" "}
          <span className="font-semibold text-foreground">{providerName}</span>
          <span className="mx-1 text-border">·</span>
          <span className="font-medium text-emerald-800">
            {config.shortLabelFa}
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <label className="mb-1.5 block text-[13px] font-medium">
            شرح استعلام
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="min-h-[6rem] resize-none rounded-xl border-border/80 bg-muted/20 text-[14px] leading-7"
            placeholder="مثلاً سم‌پاشی گندم، مساحت تقریبی، زمان مدنظر..."
          />

          <div className="mt-4 space-y-1.5">
            <label className="text-[13px] font-medium" htmlFor="inquiry-area">
              مساحت (هکتار) — اختیاری
            </label>
            <Input
              id="inquiry-area"
              type="number"
              inputMode="decimal"
              value={areaHectare}
              onChange={(e) => setAreaHectare(e.target.value)}
              className="h-11 rounded-xl"
              placeholder="۰"
            />
          </div>

          <div className="mt-5 space-y-2">
            <h3 className="text-[13px] font-bold">بازه زمانی</h3>
            <p className="text-[11px] leading-5 text-muted-foreground">
              بازه ترجیحی را انتخاب کنید — حتی اگر آن روز مشغول یا بدون پنجره
              آزاد باشد. این استعلام فقط برای همین خدمات‌دهنده ارسال می‌شود.
            </p>
            {availabilityQuery.isLoading ? (
              <div className="flex h-48 items-center justify-center rounded-2xl bg-muted/30">
                <Loader2 className="size-5 animate-spin text-primary" />
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl ring-1 ring-black/[0.04]">
                <ServiceAvailabilityCalendar
                  mode="range-pick"
                  slots={calendarSlots}
                  outages={outages}
                  selectedFrom={rangeFrom}
                  selectedTo={rangeTo}
                  onRangeChange={(from, to) => {
                    setRangeFrom(from);
                    setRangeTo(to);
                    setError(null);
                  }}
                />
              </div>
            )}
          </div>

          {mapRequired ? (
            <div className="mt-5 space-y-2">
              <h3 className="flex items-center gap-1.5 text-[13px] font-bold">
                <MapPin className="size-4 text-primary" />
                محل انجام کار
              </h3>
              <ProductMapPicker
                latitude={latitude}
                longitude={longitude}
                onChange={(coords) => {
                  setLatitude(coords?.latitude);
                  setLongitude(coords?.longitude);
                  setError(null);
                }}
                markerLabel="محل کار"
                required
              />
            </div>
          ) : null}

          {error ? (
            <p className="mt-3 text-[12px] text-destructive">{error}</p>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-border/70 bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button
            type="button"
            className={cn(
              "h-12 w-full rounded-2xl text-[14px] font-bold",
              "bg-emerald-700 hover:bg-emerald-800",
            )}
            disabled={!canSend}
            onClick={handleSubmit}
          >
            {createJob.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "ارسال استعلام"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
