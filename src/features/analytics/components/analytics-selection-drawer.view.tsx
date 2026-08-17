"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";

import {
  MobileSearchListPanel,
  MobileSearchPickerRow,
} from "@/components/mobile-search-picker";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useAnalyticsDrawer } from "@/features/analytics/store/use-analytics-drawer";
import { useAnalyticsStore } from "@/features/analytics/store/use-analytics-store";
import type { AnalyticsProductType } from "@/features/analytics/analytics.types";

type LocationStep = "home" | "province" | "city";

const PRODUCT_TYPES: Array<{
  id: AnalyticsProductType;
  label: string;
  description: string;
}> = [
  { id: "زراعی", label: "زراعی", description: "صیفی، غلات، دام و..." },
  { id: "باغی", label: "باغی", description: "میوه‌ها و باغات" },
];

export const AnalyticsSelectionDrawer = () => {
  const router = useRouter();
  const { isOpen, close } = useAnalyticsDrawer();
  const {
    provinceId,
    cityId,
    productType,
    setProvinceId,
    setCityId,
    setProductType,
  } = useAnalyticsStore();

  const [step, setStep] = useState<LocationStep>("home");
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId);

  useEffect(() => {
    if (!isOpen) setStep("home");
  }, [isOpen]);

  const provinceOptions = useMemo(
    () =>
      provinces.map((province) => ({ id: province.id, label: province.name })),
    [provinces],
  );

  const cityOptions = useMemo(
    () => cities.map((city) => ({ id: city.id, label: city.name })),
    [cities],
  );

  const selectedProvinceLabel =
    provinces.find((province) => province.id === provinceId)?.name ?? null;
  const selectedCityLabel =
    cities.find((city) => city.id === cityId)?.name ?? null;
  const isListStep = step === "province" || step === "city";

  const handleViewStats = () => {
    close();
    router.push("/analytics/chart");
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && close()}>
      <SheetContent
        side="bottom"
        overlayClassName="z-[300]"
        hideCloseButton={isListStep}
        className={cn(
          "z-[310] mx-auto flex w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-2xl p-0",
          isListStep ? "h-[88vh] max-h-[88vh]" : "max-h-[85vh]",
        )}
      >
        {step === "home" ? (
          <>
            <SheetHeader className="shrink-0 border-b border-border px-4 pb-3 pt-4 text-center">
              <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <BarChart3 className="size-5" />
              </div>
              <SheetTitle className="text-base font-bold">
                فیلتر آمار
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                نوع محصول و موقعیت جغرافیایی را انتخاب کنید
              </SheetDescription>
            </SheetHeader>

            <div className="min-w-0 overflow-y-auto px-4 py-4 scrollbar-none">
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    نوع محصول
                  </label>
                  <div className="grid min-w-0 grid-cols-2 gap-2">
                    {PRODUCT_TYPES.map((type) => {
                      const isActive = productType === type.id;

                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setProductType(type.id)}
                          className={cn(
                            "min-w-0 rounded-2xl border p-3 text-right transition",
                            isActive
                              ? "border-primary bg-primary/10 ring-1 ring-primary/15"
                              : "border-border bg-card hover:border-primary/25",
                          )}
                        >
                          <p
                            className={cn(
                              "text-sm font-bold",
                              isActive ? "text-primary" : "text-foreground",
                            )}
                          >
                            {type.label}
                          </p>
                          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                            {type.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    موقعیت
                  </label>
                  <div className="space-y-2 rounded-2xl border border-border bg-card p-2">
                    <MobileSearchPickerRow
                      label="استان"
                      value={selectedProvinceLabel}
                      placeholder="انتخاب استان"
                      isLoading={provincesLoading}
                      onClick={() => setStep("province")}
                    />

                    <MobileSearchPickerRow
                      label="شهر"
                      value={selectedCityLabel}
                      placeholder={
                        provinceId
                          ? "همه شهرها (اختیاری)"
                          : "ابتدا استان را انتخاب کنید"
                      }
                      disabled={!provinceId}
                      isLoading={Boolean(provinceId && citiesLoading)}
                      onClick={() => setStep("city")}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleViewStats}
                  disabled={!provinceId}
                  className="flex w-full min-w-0 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                >
                  <TrendingUp className="size-4" />
                  مشاهده آمار
                </button>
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
              setProvinceId(Number(option.id));
              setCityId(null);
              setStep("home");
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
              setCityId(Number(option.id));
              setStep("home");
            }}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
