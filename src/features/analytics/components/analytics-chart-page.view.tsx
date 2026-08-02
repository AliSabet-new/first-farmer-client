"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronRight,
  MapPin,
  MoreHorizontal,
  TrendingUp,
} from "lucide-react";

import { Shimmer } from "@/components/ui/shimmer";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useAnalyticsProducts } from "@/features/analytics/api/use-analytics-products.api";
import {
  ANALYTICS_CHART_HELPERS,
  ANALYTICS_CHART_TITLES,
} from "@/features/analytics/analytics.config";
import { AnalyticsBarChart } from "@/features/analytics/components/analytics-bar-chart.view";
import { AnalyticsModeSelector } from "@/features/analytics/components/analytics-mode-selector.view";
import { useAnalyticsStore } from "@/features/analytics/store/use-analytics-store";
import { buildCategoryTypeMap, buildChartSeries, computeAnalyticsStats } from "@/features/analytics/analytics.utils";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";
import { useNavigateBack } from "@/hooks/use-navigate-back";

export const AnalyticsChartPageView = () => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const {
    provinceId,
    cityId,
    productType,
    chartMode,
    setChartMode,
    setStatisticsData,
    datas,
    totalFilteredProducts,
    totalArea,
    totalAmount,
    grt,
  } = useAnalyticsStore();

  const { data: products = [], isLoading } = useAnalyticsProducts();
  const { data: categories = [] } = useProductCategories();
  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(provinceId);

  useEffect(() => {
    if (provinceId == null) {
      router.replace("/analytics");
    }
  }, [provinceId, router]);

  const categoryTypeMap = useMemo(() => buildCategoryTypeMap(categories), [categories]);

  useEffect(() => {
    if (provinceId == null) return;

    const stats = computeAnalyticsStats({
      products,
      provinceId,
      cityId,
      productType,
      chartMode,
      categoryTypeMap,
    });

    setStatisticsData(stats);
  }, [
    products,
    provinceId,
    cityId,
    productType,
    chartMode,
    categoryTypeMap,
    setStatisticsData,
  ]);

  const locationLabel = useMemo(() => {
    const provinceName = provinces.find((item) => item.id === provinceId)?.name;
    const cityName = cities.find((item) => item.id === cityId)?.name;

    if (cityName) return `${provinceName} - ${cityName}`;
    if (provinceName) return provinceName;
    return "";
  }, [provinceId, cityId, provinces, cities]);

  const locationName = useMemo(() => {
    const cityName = cities.find((item) => item.id === cityId)?.name;
    const provinceName = provinces.find((item) => item.id === provinceId)?.name;

    if (cityName) return `شهرستان ${cityName}`;
    if (provinceName) return `استان ${provinceName}`;
    return "";
  }, [provinceId, cityId, provinces, cities]);

  const smartAnalysisSentence = useMemo(() => {
    if (!grt || provinceId == null) return "";

    const cityName = cities.find((item) => item.id === cityId)?.name;
    const provinceName = provinces.find((item) => item.id === provinceId)?.name;
    const location = cityName ? `شهرستان ${cityName}` : `استان ${provinceName}`;

    return `بیشترین محصول ثبت‌شده در ${location} «${grt.name}» با ${grt.count} ثبت فروش و ${grt.amount} تن عرضه است.`;
  }, [grt, provinceId, cityId, provinces, cities]);

  const chartData = useMemo(() => buildChartSeries(datas), [datas]);

  if (provinceId == null) return null;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 px-3 py-3">
          <button
            type="button"
            onClick={goBack}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="flex items-center justify-center gap-2 rounded-full bg-primary/10 px-3 py-1.5">
            <MapPin className="size-4 text-primary" />
            <span className="truncate text-sm font-semibold text-primary">{locationLabel}</span>
          </div>
          <div aria-hidden />
        </div>

        <div className="px-4 pb-3">
          <AnalyticsModeSelector
            chartMode={chartMode}
            onChange={setChartMode}
            hint="بیشترین محصول ثبت‌شده در این منطقه از نظر:"
          />
        </div>
      </header>

      <main className="min-w-0 space-y-4 px-4 py-5">
        <section className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-sm">
          <h3 className="mb-3 text-center text-sm font-bold text-foreground">
            {ANALYTICS_CHART_TITLES[chartMode]}
          </h3>

          {isLoading ? (
            <Shimmer className="h-[300px] w-full rounded-2xl" />
          ) : datas.length > 0 ? (
            <AnalyticsBarChart data={chartData} chartMode={chartMode} productType={productType} />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-2xl bg-muted text-sm font-medium text-muted-foreground">
              داده‌ای یافت نشد
            </div>
          )}

          <p className="mt-3 text-center text-xs leading-6 text-muted-foreground">
            {ANALYTICS_CHART_HELPERS[chartMode]}
          </p>
        </section>

        <section className="overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BarChart3 className="size-4" />
            </span>
            <span className="text-sm font-semibold text-foreground">
              خلاصه آمار {locationName}
            </span>
          </div>
          <div className="grid min-w-0 grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-muted/60 px-2 py-3">
              <p className="text-xl font-bold text-foreground">{totalFilteredProducts}</p>
              <p className="text-[11px] text-muted-foreground">ثبت فروش</p>
            </div>
            <div className="rounded-xl bg-muted/60 px-2 py-3">
              <p className="text-xl font-bold text-foreground">{totalAmount}</p>
              <p className="text-[11px] text-muted-foreground">تن</p>
            </div>
            <div className="rounded-xl bg-muted/60 px-2 py-3">
              <p className="text-xl font-bold text-foreground">{totalArea > 0 ? totalArea : "—"}</p>
              <p className="text-[11px] text-muted-foreground">هکتار</p>
            </div>
          </div>
          {smartAnalysisSentence ? (
            <p className="mt-3 border-t border-border pt-3 text-xs leading-6 text-muted-foreground">
              {smartAnalysisSentence}
            </p>
          ) : null}
        </section>

        {grt ? (
          <section className="overflow-hidden rounded-3xl border border-amber-200/80 bg-amber-50/60 p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-lg bg-amber-500 p-1.5 text-white">
                <TrendingUp className="size-4" />
              </span>
              <span className="font-semibold text-amber-800">
                بیشترین محصولات ثبت‌شده برای فروش
              </span>
            </div>
            <h3 className="mb-1 text-xl font-bold text-amber-900">{grt.name}</h3>
            <p className="mb-3 text-sm text-amber-700">
              {grt.count} ثبت فروش • {grt.amount} تن •{" "}
              {grt.area > 0 ? `${grt.area} هکتار` : "—"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(["count", "amount", "area"] as const).map((mode) => {
                const value =
                  mode === "count" ? grt.count : mode === "amount" ? grt.amount : grt.area > 0 ? grt.area : "—";

                return (
                  <div
                    key={mode}
                    className={`rounded-xl p-2 text-center ${
                      chartMode === mode ? "bg-amber-200/80 ring-2 ring-amber-400" : "bg-white/60"
                    }`}
                  >
                    <p className="text-lg font-bold text-amber-700">{value}</p>
                    <p className="text-[10px] text-amber-600">
                      {mode === "count" ? "ثبت فروش" : mode === "amount" ? "تن" : "هکتار"}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>

      {datas.length >= 5 ? (
        <div className="sticky bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <button
            type="button"
            onClick={() => router.push("/analytics/details")}
            className="flex w-full min-w-0 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground"
          >
            <MoreHorizontal className="size-5" />
            جزییات بیشتر
          </button>
        </div>
      ) : null}

      {datas.length > 0 && datas.length < 5 ? (
        <div className="sticky bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <button
            type="button"
            onClick={() => router.push("/products/new")}
            className="flex w-full min-w-0 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground"
          >
            <MapPin className="size-5" />
            ثبت محصول
          </button>
        </div>
      ) : null}
    </div>
  );
};
