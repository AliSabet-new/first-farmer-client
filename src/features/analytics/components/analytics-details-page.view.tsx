"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { ANALYTICS_MODE_CONFIG } from "@/features/analytics/analytics.config";
import { AnalyticsModeSelector } from "@/features/analytics/components/analytics-mode-selector.view";
import { useAnalyticsStore } from "@/features/analytics/store/use-analytics-store";
import { useNavigateBack } from "@/hooks/use-navigate-back";

export const AnalyticsDetailsPageView = () => {
  const router = useRouter();
  const goBack = useNavigateBack("/profile");
  const { provinceId, cityId, chartMode, setChartMode, datas } = useAnalyticsStore();
  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(provinceId);

  useEffect(() => {
    if (provinceId == null || datas.length === 0) {
      router.replace("/analytics");
    }
  }, [provinceId, datas, router]);

  const config = ANALYTICS_MODE_CONFIG[chartMode];

  const locationLabel = useMemo(() => {
    const provinceName = provinces.find((item) => item.id === provinceId)?.name;
    const cityName = cities.find((item) => item.id === cityId)?.name;
    return cityName ? `${provinceName} - ${cityName}` : provinceName ?? "";
  }, [provinceId, cityId, provinces, cities]);

  const sortedData = useMemo(() => {
    const totals = datas.reduce(
      (acc, item) => ({
        count: acc.count + item.count,
        area: acc.area + item.area,
        amount: acc.amount + item.amount,
      }),
      { count: 0, area: 0, amount: 0 },
    );

    return datas
      .map((item) => {
        let value: number;
        let percent: number;

        switch (chartMode) {
          case "count":
            value = item.count;
            percent =
              totals.count > 0 ? Number(((item.count / totals.count) * 100).toFixed(2)) : 0;
            break;
          case "amount":
            value = item.amount;
            percent =
              totals.amount > 0 ? Number(((item.amount / totals.amount) * 100).toFixed(2)) : 0;
            break;
          case "area":
            value = item.area;
            percent =
              totals.area > 0 ? Number(((item.area / totals.area) * 100).toFixed(2)) : 0;
            break;
        }

        return { ...item, value, percent };
      })
      .sort((a, b) => b.value - a.value);
  }, [datas, chartMode]);

  if (provinceId == null || datas.length === 0) return null;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-10" dir="rtl">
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
          <h1 className="text-center text-sm font-bold text-foreground">همه محصولات</h1>
          <div aria-hidden />
        </div>

        <div className="px-4 pb-3">
          <AnalyticsModeSelector chartMode={chartMode} onChange={setChartMode} compact />
        </div>
      </header>

      <main className="space-y-4 px-4 py-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{locationLabel}</span>
          <span className="text-xs text-muted-foreground">
            {sortedData.length.toLocaleString("fa-IR")} مورد
          </span>
        </div>

        <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
          درصدها بر اساس {config.label} محاسبه شده
        </p>

        <div className="space-y-3">
          {sortedData.map((item, index) => (
            <div
              key={item.categoryId}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm"
            >
              <RankBadge rank={index + 1} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{item.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.count} ثبت • {item.amount} تن •{" "}
                  {item.area > 0 ? `${item.area} هکتار` : "—"}
                </p>
              </div>
              <span className="text-sm font-bold text-primary">{item.percent}%</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const RankBadge = ({ rank }: { rank: number }) => {
  const className =
    rank === 1
      ? "bg-amber-400 text-white"
      : rank === 2
        ? "bg-gray-300 text-gray-700"
        : rank === 3
          ? "bg-orange-300 text-white"
          : "bg-muted text-muted-foreground";

  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${className}`}
    >
      {rank}
    </span>
  );
};
