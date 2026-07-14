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
  /** Raise above bottom nav / parent sheets (defaults match create flows). */
  overlayClassName?: string;
  contentClassName?: string;
  /** e.g. محصول / آگهی — used in sheet title/copy */
  entityLabel?: string;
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
  overlayClassName = "z-[300]",
  contentClassName,
  entityLabel = "محصول",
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
        overlayClassName={overlayClassName}
        hideCloseButton
        className={cn(
          "z-[310] mx-auto flex max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0 pb-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]",
          isListStep ? "h-[88vh] max-h-[88vh]" : "max-h-[85vh]",
          contentClassName,
        )}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        {step === "home" ? (
          <>
            <SheetHeader className="shrink-0 border-b border-border px-4 pb-3 pt-3 text-center">
              <SheetTitle className="text-base font-bold">موقعیت {entityLabel}</SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                استان و شهر محل عرضه {entityLabel} را مشخص کنید
              </SheetDescription>
            </SheetHeader>

            <div className="overflow-y-auto px-3 py-4 scrollbar-none">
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
