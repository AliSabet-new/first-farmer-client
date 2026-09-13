"use client";

import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { cn } from "@/lib/utils";

type SupplyDeliveryLocationFieldProps = {
  cityId?: number;
  provinceId?: number;
  disabled?: boolean;
  invalid?: boolean;
  label?: string;
  placeholder?: string;
  overlayClassName?: string;
  contentClassName?: string;
  onProvinceChange: (provinceId?: number) => void;
  onCityChange: (cityId?: number) => void;
};

export const SupplyDeliveryLocationField = ({
  cityId,
  provinceId,
  disabled,
  invalid,
  label = "محل تحویل",
  placeholder = "استان و شهر محل تحویل را انتخاب کنید",
  overlayClassName,
  contentClassName,
  onProvinceChange,
  onCityChange,
}: SupplyDeliveryLocationFieldProps) => {
  const [open, setOpen] = useState(false);
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: cities = [], isLoading: citiesLoading } = useCities(
    provinceId || null,
  );
  const locationLabel = useMemo(() => {
    const provinceName = provinces.find((item) => item.id === provinceId)?.name;
    const cityName = cities.find((item) => item.id === cityId)?.name;
    if (cityName && provinceName) return `${cityName} - ${provinceName}`;
    return cityName || provinceName || "";
  }, [cities, cityId, provinceId, provinces]);

  return (
    <div className={cn(invalid && "rounded-2xl ring-2 ring-destructive/30")}>
      <MobileSearchPickerRow
        label={label}
        value={locationLabel}
        placeholder={placeholder}
        icon={<MapPin className="size-5" />}
        isLoading={provincesLoading}
        disabled={disabled}
        required
        onClick={() => setOpen(true)}
      />
      <ProductLocationSheet
        open={open}
        onOpenChange={setOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        citiesLoading={citiesLoading}
        provincesLoading={provincesLoading}
        overlayClassName={overlayClassName ?? "z-[300]"}
        contentClassName={contentClassName}
        entityLabel="محل تحویل"
        onProvinceChange={(nextProvinceId) => {
          onProvinceChange(nextProvinceId ?? undefined);
          onCityChange(undefined);
        }}
        onCityChange={(nextCityId) => {
          onCityChange(nextCityId ?? undefined);
          if (nextCityId) setOpen(false);
        }}
      />
    </div>
  );
};
