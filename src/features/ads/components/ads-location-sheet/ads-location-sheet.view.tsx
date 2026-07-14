"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, MapPin } from "lucide-react";

import {
  MobileSearchListPanel,
  MobileSearchPickerRow,
} from "@/components/mobile-search-picker";
import { AdsLocationSheetShimmer } from "@/features/ads/components/ads-location-sheet/ads-location-sheet-shimmer.view";
import {
  Sheet,
  SheetContent,
  SheetDescription,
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
  onConfirm: () => void;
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
  onConfirm,
  citiesLoading = false,
  provincesLoading = false,
}: AdsLocationSheetProps) => {
  const [step, setStep] = useState<LocationStep>("home");

  useEffect(() => {
    if (!open) {
      setStep("home");
    }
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
      : provinces.find((province) => province.id === provinceId)?.name ?? null;

  const selectedCityLabel =
    cityId == null
      ? provinceId
        ? "همه شهرها"
        : null
      : cities.find((city) => city.id === cityId)?.name ?? null;

  const handleProvinceSelect = (option: { id: number | string; label: string }) => {
    const nextProvinceId =
      option.id === ALL_PROVINCE_ID || option.id == null ? null : Number(option.id);

    onProvinceChange(nextProvinceId);
    onCityChange(null);

    if (nextProvinceId == null) {
      setStep("home");
      return;
    }

    setStep("city");
  };

  const handleCitySelect = (option: { id: number | string; label: string }) => {
    onCityChange(option.id === ALL_CITY_ID || option.id == null ? null : Number(option.id));
    setStep("home");
  };

  const isListStep = step === "province" || step === "city";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        hideCloseButton={isListStep}
        className={cn(
          "z-[310] mx-auto flex max-w-md flex-col gap-0 overflow-hidden rounded-t-2xl p-0",
          isListStep ? "h-[88vh] max-h-[88vh]" : "max-h-[85vh]",
        )}
      >
        {step === "home" ? (
          <>
            <SheetHeader className="shrink-0 border-b border-gray-100 px-4 pb-3 pt-4 text-center">
              <SheetTitle className="text-base font-bold">انتخاب استان و شهر</SheetTitle>
              <SheetDescription className="text-xs text-gray-500">
                برای جستجوی دقیق‌تر، موقعیت خود را مشخص کنید
              </SheetDescription>
            </SheetHeader>

            <div className="overflow-y-auto px-3 py-4 scrollbar-none">
              {provincesLoading ? (
                <AdsLocationSheetShimmer />
              ) : (
                <div className="space-y-3">
                  <MobileSearchPickerRow
                    label="استان"
                    value={selectedProvinceLabel}
                    placeholder="همه ایران"
                    icon={<MapPin className="h-5 w-5" />}
                    onClick={() => setStep("province")}
                  />

                  <MobileSearchPickerRow
                    label="شهر"
                    value={selectedCityLabel}
                    placeholder={provinceId ? "همه شهرها" : "ابتدا استان را انتخاب کنید"}
                    icon={<Building2 className="h-5 w-5" />}
                    disabled={!provinceId}
                    isLoading={Boolean(provinceId && citiesLoading)}
                    onClick={() => setStep("city")}
                  />

                  <button
                    type="button"
                    onClick={onConfirm}
                    className="mt-2 w-full rounded-2xl bg-newreezGreen py-3.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] active:opacity-95"
                  >
                    تایید
                  </button>
                </div>
              )}
            </div>
          </>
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
