"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { CityOption, ProvinceOption } from "@/features/ads/api/classified-feed.types";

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
}: AdsLocationSheetProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        className={cn("z-[310] mx-auto max-w-md rounded-t-2xl")}
      >
        <SheetHeader className="text-center">
          <SheetTitle className="text-sm">انتخاب استان و شهر</SheetTitle>
          <SheetDescription className="text-xs">محدوده نمایش آگهی‌ها را مشخص کنید</SheetDescription>
        </SheetHeader>

        <div className="space-y-3 px-1">
          <label className="flex flex-col gap-1.5 text-sm">
            <span>استان</span>
            <select
              value={provinceId ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                onProvinceChange(value ? Number(value) : null);
                onCityChange(null);
              }}
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none"
            >
              <option value="">همه ایران</option>
              {provinces.map((province) => (
                <option key={province.id} value={province.id}>
                  {province.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span>شهر</span>
            <select
              value={cityId ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                onCityChange(value ? Number(value) : null);
              }}
              disabled={!provinceId}
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none disabled:bg-gray-50"
            >
              <option value="">همه شهرها</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onConfirm}
            className="w-full rounded-lg bg-newreezGreen py-2.5 text-sm font-semibold text-white"
          >
            تایید
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
