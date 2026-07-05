"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, MapPin } from "lucide-react";

import { MobileSearchListPanel, MobileSearchPickerRow } from "@/components/mobile-search-picker";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { CityOption, ProvinceOption } from "@/features/ads/api/classified-feed.types";

type LocationStep = "home" | "province" | "city";

type ProductLocationSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provinces: ProvinceOption[];
  cities: CityOption[];
  provinceId: number | null;
  cityId: number | null;
  onProvinceChange: (provinceId: number | null) => void;
  onCityChange: (cityId: number | null) => void;
  citiesLoading?: boolean;
  provincesLoading?: boolean;
};

export const ProductLocationSheet = ({
  open,
  onOpenChange,
  provinces,
  cities,
  provinceId,
  cityId,
  onProvinceChange,
  onCityChange,
  citiesLoading = false,
  provincesLoading = false,
}: ProductLocationSheetProps) => {
  const [step, setStep] = useState<LocationStep>("home");

  useEffect(() => {
    if (!open) setStep("home");
  }, [open]);

  const provinceOptions = useMemo(
    () => provinces.map((province) => ({ id: province.id, label: province.name })),
    [provinces],
  );

  const cityOptions = useMemo(
    () => cities.map((city) => ({ id: city.id, label: city.name })),
    [cities],
  );

  const selectedProvinceLabel = provinces.find((province) => province.id === provinceId)?.name ?? null;
  const selectedCityLabel = cities.find((city) => city.id === cityId)?.name ?? null;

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
              <SheetTitle className="text-base font-bold">موقعیت محصول</SheetTitle>
              <SheetDescription className="text-xs text-gray-500">
                استان و شهر محل عرضه محصول را مشخص کنید
              </SheetDescription>
            </SheetHeader>

            <div className="overflow-y-auto px-3 py-4">
              <div className="space-y-3">
                <MobileSearchPickerRow
                  label="استان"
                  value={selectedProvinceLabel}
                  placeholder="انتخاب استان"
                  icon={<MapPin className="h-5 w-5" />}
                  isLoading={provincesLoading}
                  onClick={() => setStep("province")}
                />

                <MobileSearchPickerRow
                  label="شهر"
                  value={selectedCityLabel}
                  placeholder={provinceId ? "انتخاب شهر" : "ابتدا استان را انتخاب کنید"}
                  icon={<Building2 className="h-5 w-5" />}
                  disabled={!provinceId}
                  isLoading={Boolean(provinceId && citiesLoading)}
                  onClick={() => setStep("city")}
                />
              </div>
            </div>
          </>
        ) : null}

        {step === "province" ? (
          <MobileSearchListPanel
            title="انتخاب استان"
            onBack={() => setStep("home")}
            options={provinceOptions}
            selectedId={provinceId ?? undefined}
            searchPlaceholder="جستجوی استان..."
            emptyText="استانی یافت نشد"
            isLoading={provincesLoading}
            onSelect={(option) => {
              onProvinceChange(Number(option.id));
              onCityChange(null);
              setStep("city");
            }}
          />
        ) : null}

        {step === "city" ? (
          <MobileSearchListPanel
            title="انتخاب شهر"
            onBack={() => setStep("home")}
            options={cityOptions}
            selectedId={cityId ?? undefined}
            searchPlaceholder="جستجوی شهر..."
            emptyText="شهری یافت نشد"
            isLoading={citiesLoading}
            onSelect={(option) => {
              onCityChange(Number(option.id));
              setStep("home");
              onOpenChange(false);
            }}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
