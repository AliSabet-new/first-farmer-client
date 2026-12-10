"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Check, Globe2, MapPin, X } from "lucide-react";

import {
  MobileSearchListPanel,
  MobileSearchPickerRow,
} from "@/components/mobile-search-picker";
import { AdsLocationSheetShimmer } from "@/features/ads/components/ads-location-sheet/ads-location-sheet-shimmer.view";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { CityOption, ProvinceOption } from "@/features/ads/api/classified-feed.types";

const ALL_PROVINCE_ID = -1;
const ALL_CITY_ID = -1;

type LocationStep = "home" | "province" | "city";

type AdsLocationSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provinces: ProvinceOption[];
  cities: CityOption[];
  provinceId: number | null;
  cityId: number | null;
  onProvinceChange: (provinceId: number | null) => void;
  onCityChange: (cityId: number | null) => void;
  onApply: (provinceId: number | null, cityId: number | null) => void;
  citiesLoading?: boolean;
  provincesLoading?: boolean;
};

export const AdsLocationSheet = ({
  open,
  onOpenChange,
  provinces,
  cities,
  provinceId,
  cityId,
  onProvinceChange,
  onCityChange,
  onApply,
  citiesLoading = false,
  provincesLoading = false,
}: AdsLocationSheetProps) => {
  const [step, setStep] = useState<LocationStep>("home");

  useEffect(() => {
    if (!open) setStep("home");
  }, [open]);

  const provinceOptions = useMemo(
    () => [
      { id: ALL_PROVINCE_ID, label: "همه ایران" },
      ...provinces.map((province) => ({ id: province.id, label: province.name })),
    ],
    [provinces],
  );

  const cityOptions = useMemo(
    () => [
      { id: ALL_CITY_ID, label: "همه شهرها" },
      ...cities.map((city) => ({ id: city.id, label: city.name })),
    ],
    [cities],
  );

  const selectedProvinceLabel =
    provinceId == null
      ? "همه ایران"
      : (provinces.find((province) => province.id === provinceId)?.name ?? null);

  const selectedCityLabel =
    cityId == null
      ? provinceId
        ? "همه شهرها"
        : null
      : (cities.find((city) => city.id === cityId)?.name ?? null);

  const summaryLabel =
    cityId != null && selectedCityLabel
      ? selectedCityLabel
      : provinceId != null && selectedProvinceLabel
        ? selectedProvinceLabel
        : "همه ایران";

  const hasScopedLocation = provinceId != null || cityId != null;

  const applyAndClose = (nextProvinceId: number | null, nextCityId: number | null) => {
    onProvinceChange(nextProvinceId);
    onCityChange(nextCityId);
    onApply(nextProvinceId, nextCityId);
    onOpenChange(false);
  };

  const handleProvinceSelect = (option: { id: number | string; label: string }) => {
    const nextProvinceId =
      option.id === ALL_PROVINCE_ID || option.id == null ? null : Number(option.id);

    if (nextProvinceId == null) {
      applyAndClose(null, null);
      return;
    }

    onProvinceChange(nextProvinceId);
    onCityChange(null);
    setStep("city");
  };

  const handleCitySelect = (option: { id: number | string; label: string }) => {
    const nextCityId =
      option.id === ALL_CITY_ID || option.id == null ? null : Number(option.id);
    applyAndClose(provinceId, nextCityId);
  };

  const isListStep = step === "province" || step === "city";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        hideCloseButton={isListStep}
        className={cn(
          "z-[310] mx-auto flex max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]",
          isListStep ? "h-[88vh] max-h-[88vh]" : "max-h-[85vh]",
        )}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />

        {step === "home" ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <SheetHeader className="shrink-0 px-4 pb-3 pt-3 text-center">
              <SheetTitle className="text-base font-bold">انتخاب موقعیت</SheetTitle>
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 scrollbar-none">
              {provincesLoading ? (
                <AdsLocationSheetShimmer />
              ) : (
                <div className="space-y-3">
                  {hasScopedLocation ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-3.5 py-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                        <MapPin className="size-5" />
                      </div>
                      <div className="min-w-0 flex-1 text-right">
                        <p className="truncate text-sm font-bold text-red-600">
                          {summaryLabel}
                        </p>
                        {cityId != null && selectedProvinceLabel ? (
                          <p className="truncate text-[11px] text-gray-500">
                            {selectedProvinceLabel}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onProvinceChange(null);
                          onCityChange(null);
                        }}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-50 hover:text-gray-700"
                        aria-label="پاک کردن موقعیت"
                      >
                        <X size={16} strokeWidth={2} />
                      </button>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => applyAndClose(null, null)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-right transition active:scale-[0.99]",
                      !hasScopedLocation
                        ? "border-emerald-300 bg-emerald-50 shadow-sm"
                        : "border-gray-100 bg-white hover:border-gray-200",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl",
                        !hasScopedLocation
                          ? "bg-emerald-600 text-white"
                          : "bg-gray-50 text-gray-500",
                      )}
                    >
                      <Globe2 className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-gray-900">همه ایران</p>
                    </div>
                    {!hasScopedLocation ? (
                      <Check
                        className="size-5 shrink-0 text-emerald-600"
                        strokeWidth={2.5}
                      />
                    ) : null}
                  </button>

                  <div className="space-y-2.5 pt-1">
                    <p className="px-1 text-[11px] font-semibold text-gray-400">
                      محدود کردن به منطقه
                    </p>

                    <MobileSearchPickerRow
                      label="استان"
                      value={provinceId == null ? null : selectedProvinceLabel}
                      placeholder="انتخاب استان"
                      icon={<MapPin className="h-5 w-5" />}
                      onClick={() => setStep("province")}
                    />

                    <MobileSearchPickerRow
                      label="شهر"
                      value={
                        provinceId == null
                          ? null
                          : cityId == null
                            ? "همه شهرها"
                            : selectedCityLabel
                      }
                      placeholder={
                        provinceId ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"
                      }
                      icon={<Building2 className="h-5 w-5" />}
                      disabled={!provinceId}
                      isLoading={Boolean(provinceId && citiesLoading)}
                      onClick={() => setStep("city")}
                    />
                  </div>
                </div>
              )}
            </div>

            {!provincesLoading ? (
              <div className="shrink-0 border-t border-gray-100 bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
                <button
                  type="button"
                  onClick={() => applyAndClose(provinceId, cityId)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-newreezGreen py-3.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] active:opacity-95"
                >
                  <Check size={16} strokeWidth={2.5} className="shrink-0" />
                  {hasScopedLocation
                    ? `تأیید · ${summaryLabel}`
                    : "تأیید · همه ایران"}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {step === "province" ? (
          <MobileSearchListPanel
            title="انتخاب استان"
            onBack={() => setStep("home")}
            options={provinceOptions}
            selectedId={provinceId ?? ALL_PROVINCE_ID}
            searchPlaceholder="جستجوی استان..."
            emptyText="استانی یافت نشد"
            onSelect={handleProvinceSelect}
          />
        ) : null}

        {step === "city" ? (
          <MobileSearchListPanel
            title="انتخاب شهر"
            onBack={() => setStep("home")}
            options={cityOptions}
            selectedId={cityId ?? ALL_CITY_ID}
            searchPlaceholder="جستجوی شهر..."
            emptyText="شهری یافت نشد"
            isLoading={citiesLoading}
            loadingText="در حال بارگذاری شهرها..."
            onSelect={handleCitySelect}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
