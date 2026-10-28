"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  GitCompareArrows,
  Heart,
  Scale,
} from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/components/link";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { useSession } from "@/providers/session-provider";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import {
  useCompareOverview,
  useTrackedItemHistory,
} from "@/features/compare/api/use-compare.api";
import type { CompareOfferSummary } from "@/features/compare/api/compare.types";
import { ComparePriceChart } from "@/features/compare/components/compare-price-chart.view";
import { CompareThumb } from "@/features/compare/components/compare-thumb.view";
import { trackCompareEvent } from "@/features/compare/compare.analytics";
import {
  pushRecentCommodity,
  readCompareSelection,
  readLocalWatchlist,
  toggleCompareSelection,
  toggleLocalWatch,
  type CompareSelectionItem,
} from "@/features/compare/compare.storage";
import { useCompareWatchlist } from "@/features/compare/api/use-compare-watchlist.api";
import { useProvinces, useCities } from "@/features/ads/api/use-locations.api";

import "@/features/compare/compare-ui.css";

type OfferTab = "farmerProducts" | "ads" | "supplierListings";

type CompareCommodityViewProps = {
  trackedItemId: number;
};

function SourceChip({
  children,
  tone = "hub",
}: {
  children: ReactNode;
  tone?: "hub" | "offer" | "promo";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold",
        tone === "hub" && "bg-[#e7f4ec] text-[#0f5c32]",
        tone === "offer" && "bg-slate-100 text-slate-700",
        tone === "promo" && "bg-amber-50 text-amber-800",
      )}
    >
      {children}
    </span>
  );
}

export const CompareCommodityView = ({
  trackedItemId,
}: CompareCommodityViewProps) => {
  const router = useRouter();
  const { hasSession } = useSession();
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [tab, setTab] = useState<OfferTab>("farmerProducts");
  const [selection, setSelection] = useState<CompareSelectionItem[]>([]);
  const [watching, setWatching] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | undefined>(undefined);
  const [hasPriceOnly, setHasPriceOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showOutOfBand, setShowOutOfBand] = useState(false);

  const { data, isLoading, isError } = useCompareOverview({
    trackedItemId,
    cityId,
  });
  const { data: history } = useTrackedItemHistory(trackedItemId, days);
  const watchlistApi = useCompareWatchlist(hasSession);
  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(provinceId);

  useEffect(() => {
    setSelection(readCompareSelection());
  }, [trackedItemId]);

  useEffect(() => {
    if (hasSession && watchlistApi.list.data) {
      const hit = watchlistApi.list.data.find(
        (w) => w.trackedItemId === trackedItemId,
      );
      setWatching(Boolean(hit));
      setNotifyEnabled(hit?.notifyEnabled ?? true);
      return;
    }
    setWatching(
      readLocalWatchlist().some((w) => w.trackedItemId === trackedItemId),
    );
  }, [hasSession, trackedItemId, watchlistApi.list.data]);

  useEffect(() => {
    if (!data?.commodity) return;
    pushRecentCommodity({
      trackedItemId: data.commodity.trackedItemId,
      name: data.commodity.name,
      unit: data.commodity.unit,
    });
    trackCompareEvent("commodity_selected", { trackedItemId });
  }, [data?.commodity, trackedItemId]);

  const outOfBandCount =
    (data?.offers.outOfBand?.farmerProducts.length ?? 0) +
    (data?.offers.outOfBand?.ads.length ?? 0);

  const offers = useMemo(() => {
    let raw: CompareOfferSummary[] = [];
    if (showOutOfBand && tab !== "supplierListings") {
      raw =
        tab === "farmerProducts"
          ? (data?.offers.outOfBand?.farmerProducts ?? [])
          : (data?.offers.outOfBand?.ads ?? []);
    } else {
      raw = data?.offers[tab] ?? [];
    }
    return raw.filter((offer) => {
      if (hasPriceOnly && offer.price == null) return false;
      if (verifiedOnly && !(offer.trustLevel != null && offer.trustLevel >= 2))
        return false;
      return true;
    });
  }, [data?.offers, tab, hasPriceOnly, verifiedOnly, showOutOfBand]);

  const tabCounts = useMemo(() => {
    const buckets = data?.offers;
    if (!buckets) return { farmerProducts: 0, ads: 0, supplierListings: 0 };
    return {
      farmerProducts: buckets.farmerProducts.length,
      ads: buckets.ads.length,
      supplierListings: buckets.supplierListings.length,
    };
  }, [data?.offers]);

  const emptyTabCopy: Record<OfferTab, string> = {
    farmerProducts: showOutOfBand
      ? "محصول خارج از بازه‌ای نیست."
      : "محصول هم‌تراز میدان پیدا نشد.",
    ads: showOutOfBand ? "آگهی خارج از بازه‌ای نیست." : "آگهی هم‌تراز میدان پیدا نشد.",
    supplierListings: "تأمین‌کننده‌ای پیدا نشد.",
  };

  const alternateTabWithOffers = useMemo(() => {
    const order: OfferTab[] = ["farmerProducts", "ads", "supplierListings"];
    return order.find((key) => key !== tab && tabCounts[key] > 0) ?? null;
  }, [tab, tabCounts]);

  const alternateTabLabel: Record<OfferTab, string> = {
    farmerProducts: "محصولات",
    ads: "آگهی‌ها",
    supplierListings: "تأمین",
  };

  const selectionKeys = useMemo(
    () => new Set(selection.map((s) => `${s.sourceType}:${s.id}`)),
    [selection],
  );

  const onToggleSelect = (offer: CompareOfferSummary) => {
    const next = toggleCompareSelection(offer);
    setSelection(next);
    trackCompareEvent("offer_added_to_comparison", {
      sourceType: offer.sourceType,
      id: offer.id,
    });
  };

  const onWatch = async () => {
    if (!data?.commodity) return;
    trackCompareEvent("watchlist_add_attempted");
    if (!hasSession) {
      navigateToProtectedRoute(`/compare/${trackedItemId}`);
      return;
    }
    try {
      if (watching) {
        await watchlistApi.remove.mutateAsync(trackedItemId);
        toast.message("از فهرست رصد حذف شد");
      } else {
        await watchlistApi.add.mutateAsync({
          trackedItemId,
          commodityId: Number(data.commodity.id),
          name: data.commodity.name,
          unit: data.commodity.unit,
          notifyEnabled: true,
        });
        trackCompareEvent("watchlist_item_added");
        toast.success("به فهرست رصد اضافه شد — هشدار قیمت فعال است");
      }
      setWatching(!watching);
    } catch {
      const local = toggleLocalWatch({
        trackedItemId,
        commodityId: Number(data.commodity.id),
        name: data.commodity.name,
        unit: data.commodity.unit,
        notifyEnabled: true,
      });
      setWatching(local.some((w) => w.trackedItemId === trackedItemId));
      toast.message("به‌صورت محلی ذخیره شد");
    }
  };

  const onToggleNotify = async () => {
    if (!hasSession || !watching) return;
    const next = !notifyEnabled;
    try {
      await watchlistApi.patchNotify.mutateAsync({
        trackedItemId,
        notifyEnabled: next,
      });
      setNotifyEnabled(next);
      toast.message(next ? "هشدار قیمت روشن شد" : "هشدار قیمت خاموش شد");
    } catch {
      toast.error("تغییر هشدار ناموفق بود");
    }
  };

  const offerThumbKind = (sourceType: CompareOfferSummary["sourceType"]) =>
    sourceType === "classified_ad"
      ? "ad"
      : sourceType === "farmer_product"
        ? "product"
        : "generic";

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#eef3ec] pb-28"
      dir="rtl"
    >
      <section className="compare-page-hero relative overflow-hidden text-white">
        <div className="relative z-[1] px-3 pb-5 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/compare")}
              className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15"
              aria-label="بازگشت"
            >
              <ChevronRight className="size-5" />
            </button>
            <div className="min-w-0 flex-1 text-center">
              <p className="text-[10px] font-medium tracking-[0.14em] text-white/55">
                نبض بازار
              </p>
              <h1 className="truncate compare-display text-[17px] font-bold">
                {data?.commodity.name ?? "مقایسه قیمت"}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void onWatch()}
              className={cn(
                "flex size-9 items-center justify-center rounded-full transition",
                watching
                  ? "bg-white text-[#146b3a] shadow-md"
                  : "bg-white/10 text-white ring-1 ring-white/15",
              )}
              aria-label="رصد قیمت"
            >
              {watching ? <Bell className="size-4" /> : <Heart className="size-4" />}
            </button>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-lime-100 ring-1 ring-white/15">
                  <span className="compare-pulse-dot size-1.5 rounded-full bg-lime-300" />
                  قیمت میدان
                </span>
                {data?.commodity.grade ? (
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 ring-1 ring-white/10">
                    {data.commodity.grade}
                  </span>
                ) : null}
                {data?.commodity.unit ? (
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/70 ring-1 ring-white/10">
                    واحد: {data.commodity.unit}
                  </span>
                ) : null}
              </div>
              {data?.hubSummary ? (
                <p className="mt-2.5 text-[12px] leading-5 text-white/75">
                  بازه{" "}
                  <span className="font-bold text-white tabular-nums">
                    {formatCurrency(data.hubSummary.minPrice)}
                  </span>
                  {" — "}
                  <span className="font-bold text-white tabular-nums">
                    {formatCurrency(data.hubSummary.maxPrice)}
                  </span>{" "}
                  تومان · {data.hubSummary.hubCount.toLocaleString("fa-IR")} میدان
                </p>
              ) : (
                <p className="mt-2.5 text-[12px] leading-5 text-white/70">
                  مقایسه قیمت میدان با عرضه‌های هم‌تراز
                </p>
              )}
            </div>
            {data?.commodity.icon ? (
              <div className="compare-soft-glow shrink-0 overflow-hidden rounded-2xl bg-white/10 p-1 ring-1 ring-white/15">
                <CompareThumb
                  src={data.commodity.icon}
                  alt={data.commodity.name}
                  kind="icon"
                  size="md"
                  className="!size-12 !rounded-xl"
                />
              </div>
            ) : null}
          </div>
        </div>
        <svg
          className="relative z-[1] -mb-px block w-full text-[#eef3ec]"
          viewBox="0 0 400 18"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path fill="currentColor" d="M0 10 C100 0 180 18 260 8 C340 0 380 12 400 6 L400 18 L0 18 Z" />
        </svg>
      </section>

      <main className="relative z-[1] space-y-4 px-4 pb-6 pt-1">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        ) : isError || !data ? (
          <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-12 text-center text-sm text-muted-foreground">
            دریافت اطلاعات این کالا ناموفق بود.
          </p>
        ) : (
          <>
            {watching && hasSession ? (
              <button
                type="button"
                onClick={() => void onToggleNotify()}
                className="compare-rise flex w-full items-center justify-between rounded-2xl bg-white px-3.5 py-3 text-xs font-semibold text-[#0f5c32] shadow-sm ring-1 ring-[#146b3a]/12"
              >
                <span className="inline-flex items-center gap-2">
                  <Bell className="size-3.5" />
                  هشدار تغییر قیمت میدان
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold",
                    notifyEnabled
                      ? "bg-[#e7f4ec] text-[#0f5c32]"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {notifyEnabled ? "فعال" : "خاموش"}
                </span>
              </button>
            ) : null}

            {data.meta.dataCoverage === "partial" ? (
              <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-900 ring-1 ring-amber-200/80">
                بخشی از منابع موقتاً در دسترس نیست؛ نتایج ناقص نمایش داده
                شده‌اند.
              </p>
            ) : null}

            {data.hubSummary ? (
              <section className="compare-rise overflow-hidden rounded-[1.35rem] bg-white shadow-sm ring-1 ring-black/[0.05]">
                <div className="flex items-center justify-between gap-2 border-b border-[#f0f4ee] px-4 py-3">
                  <h2 className="compare-display text-[15px] font-bold text-foreground">
                    قیمت رسمی میدان
                  </h2>
                  <SourceChip>میدان</SourceChip>
                </div>

                {(() => {
                  const avg = data.hubSummary.avgPrice;
                  const ref = data.hubSummary.referencePrice;
                  const showDistinctRef =
                    ref != null && avg != null && Math.round(ref) !== Math.round(avg);
                  const midValue = avg ?? ref;
                  return (
                <div
                  className={cn(
                    "grid gap-2 p-3.5",
                    showDistinctRef ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
                  )}
                >
                  <div className="rounded-2xl bg-[#e7f4ec] px-2.5 py-3 text-center">
                    <p className="text-[10px] font-semibold text-[#0f5c32]/70">
                      کمینه
                    </p>
                    <p className="mt-1.5 text-sm font-black tabular-nums leading-tight text-[#0f5c32]">
                      {formatCurrency(data.hubSummary.minPrice)}
                    </p>
                    <p className="mt-1 text-[9px] text-[#0f5c32]/55">تومان</p>
                  </div>
                  <div className="rounded-2xl bg-[#fff7e8] px-2.5 py-3 text-center ring-1 ring-[#d4a03a]/30">
                    <p className="text-[10px] font-semibold text-[#a16207]/80">
                      {showDistinctRef ? "میانگین" : "میانگین / مرجع"}
                    </p>
                    <p className="mt-1.5 text-sm font-black tabular-nums leading-tight text-[#a16207]">
                      {midValue != null ? formatCurrency(midValue) : "—"}
                    </p>
                    <p className="mt-1 text-[9px] text-[#a16207]/60">تومان</p>
                  </div>
                  {showDistinctRef ? (
                    <div className="rounded-2xl bg-[#eef6ff] px-2.5 py-3 text-center ring-1 ring-sky-200/60">
                      <p className="text-[10px] font-semibold text-sky-800/80">
                        مرجع
                      </p>
                      <p className="mt-1.5 text-sm font-black tabular-nums leading-tight text-sky-900">
                        {formatCurrency(ref)}
                      </p>
                      <p className="mt-1 text-[9px] text-sky-800/55">تخمین</p>
                    </div>
                  ) : null}
                  <div className="rounded-2xl bg-rose-50 px-2.5 py-3 text-center">
                    <p className="text-[10px] font-semibold text-rose-700/70">
                      بیشینه
                    </p>
                    <p className="mt-1.5 text-sm font-black tabular-nums leading-tight text-rose-700">
                      {formatCurrency(data.hubSummary.maxPrice)}
                    </p>
                    <p className="mt-1 text-[9px] text-rose-700/55">تومان</p>
                  </div>
                </div>
                  );
                })()}

                {data.hubSummary.maxPrice > data.hubSummary.minPrice ? (
                  <div className="px-3.5 pb-3.5">
                    <div className="relative h-3 rounded-full bg-[#eef3ec]">
                      <div className="absolute inset-y-0 inset-x-0 rounded-full bg-gradient-to-l from-rose-400 via-[#d4a03a] to-[#17a561]" />
                      {data.hubSummary.referencePrice != null ? (
                        <span
                          className="absolute top-1/2 z-[1] size-4 -translate-y-1/2 rounded-full border-[2.5px] border-white bg-[#d4a03a] shadow-md shadow-[#d4a03a]/40"
                          style={{
                            insetInlineStart: `calc(${Math.min(
                              100,
                              Math.max(
                                0,
                                ((data.hubSummary.referencePrice -
                                  data.hubSummary.minPrice) /
                                  (data.hubSummary.maxPrice -
                                    data.hubSummary.minPrice)) *
                                  100,
                              ),
                            )}% - 8px)`,
                          }}
                          title="قیمت مرجع"
                        />
                      ) : null}
                    </div>
                    <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                      <span>ارزان‌تر</span>
                      <span className="font-semibold text-foreground">
                        اختلاف{" "}
                        {formatCurrency(
                          data.hubSummary.maxPrice - data.hubSummary.minPrice,
                        )}
                      </span>
                      <span>گران‌تر</span>
                    </div>
                  </div>
                ) : null}

                {data.changeSummary || data.hubPrices[0] ? (
                  <div className="mx-3.5 mb-3.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    {data.hubPrices[0] ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f6f1] px-2.5 py-1">
                        <SourceChip>میدان</SourceChip>
                        {data.hubPrices[0].hubName}
                        <span>· {data.hubPrices[0].observedAt}</span>
                        {data.hubPrices[0].freshness === "stale" ? (
                          <span className="text-amber-800">· قدیمی</span>
                        ) : null}
                      </span>
                    ) : null}
                    {data.changeSummary ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold",
                          data.changeSummary.direction === "up" &&
                            "bg-rose-50 text-rose-800",
                          data.changeSummary.direction === "down" &&
                            "bg-[#e7f4ec] text-[#0f5c32]",
                          data.changeSummary.direction === "unchanged" &&
                            "bg-muted text-muted-foreground",
                        )}
                      >
                        {data.changeSummary.direction === "up" ? (
                          <ArrowUpRight className="size-3.5" />
                        ) : null}
                        {data.changeSummary.direction === "down" ? (
                          <ArrowDownRight className="size-3.5" />
                        ) : null}
                        {Math.abs(
                          data.changeSummary.changePercent,
                        ).toLocaleString("fa-IR")}
                        ٪
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </section>
            ) : (
              <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-6 text-center text-sm text-muted-foreground">
                قیمت میدان معتبری برای این کالا ثبت نشده است.
              </p>
            )}

            {data.hubPrices.length > 1 ? (
              <section className="space-y-2">
                <h2 className="compare-display text-[15px] font-bold">
                  سایر میدان‌ها
                </h2>
                {data.hubPrices
                  .filter(
                    (hub) => hub.trackedItemId !== data.commodity.trackedItemId,
                  )
                  .map((hub, index) => (
                    <div
                      key={hub.trackedItemId}
                      className="compare-rise flex items-center justify-between rounded-2xl bg-white px-3.5 py-3 shadow-sm ring-1 ring-black/[0.04]"
                      style={{ animationDelay: `${index * 40}ms` }}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {hub.hubName}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {hub.observedAt}
                          {hub.freshness === "stale" ? " · قدیمی" : ""}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-bold tabular-nums text-[#a16207]">
                        {hub.referencePrice != null
                          ? formatCurrency(hub.referencePrice)
                          : formatCurrency(hub.maxPrice)}
                      </p>
                    </div>
                  ))}
              </section>
            ) : null}

            <ComparePriceChart
              points={history?.points ?? []}
              days={days}
              hasGaps={history?.meta.hasGaps}
              onDaysChange={(next) => {
                setDays(next);
                trackCompareEvent("market_history_range_changed", {
                  days: next,
                });
              }}
            />

            {data.recommendations.length > 0 ? (
              <section className="space-y-2.5">
                <h2 className="flex items-center gap-2 compare-display text-[15px] font-bold">
                  <span className="flex size-7 items-center justify-center rounded-full bg-[#146b3a]/10 text-[#146b3a]">
                    <Scale className="size-3.5" />
                  </span>
                  پیشنهادهای سیستم
                </h2>
                {data.recommendations.map((rec, index) => (
                  <Link
                    key={rec.id}
                    href={rec.href}
                    onClick={() =>
                      trackCompareEvent("recommendation_clicked", {
                        type: rec.type,
                      })
                    }
                    className="compare-rise compare-rec-card group flex items-start gap-3 rounded-2xl bg-white p-3.5 pe-3 ps-4 shadow-sm ring-1 ring-[#146b3a]/10 transition hover:ring-[#146b3a]/30"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#e7f4ec] text-[11px] font-black text-[#0f5c32]">
                      {(index + 1).toLocaleString("fa-IR")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        <SourceChip
                          tone={rec.type === "special_sale" ? "promo" : "hub"}
                        >
                          {rec.type === "lowest_hub_price"
                            ? "میدان"
                            : rec.type === "special_sale"
                              ? "ویژه"
                              : rec.type === "closest_to_avg"
                                ? "نزدیک میانگین"
                                : rec.type === "verified_supplier"
                                  ? "تأمین"
                                  : "عرضه"}
                        </SourceChip>
                      </div>
                      <p className="text-sm font-bold text-foreground">
                        {rec.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        {rec.reason}
                      </p>
                      {rec.price != null ? (
                        <p className="mt-2 text-xs font-bold tabular-nums text-[#0f5c32]">
                          {formatCurrency(rec.price)} تومان
                        </p>
                      ) : null}
                      {rec.caveats?.length ? (
                        <p className="mt-1 text-[10px] text-amber-800">
                          {rec.caveats.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                    <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground transition group-hover:text-[#146b3a]" />
                  </Link>
                ))}
              </section>
            ) : null}

            {data.warnings.length > 0 ? (
              <ul className="space-y-1.5 rounded-2xl bg-amber-50/90 p-3.5 ring-1 ring-amber-200/70">
                {data.warnings.map((w) => (
                  <li
                    key={w.id}
                    className="text-[11px] leading-5 text-amber-950"
                  >
                    {w.message}
                  </li>
                ))}
              </ul>
            ) : null}

            <section>
              <div className="mb-3 flex items-end justify-between gap-2 px-0.5">
                <div>
                  <h2 className="compare-display text-[15px] font-bold">عرضه‌های هم‌تراز</h2>
                  {data.offerSummary?.avgPrice != null ? (
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      میانگین{" "}
                      <span className="font-bold tabular-nums text-[#0f5c32]">
                        {formatCurrency(data.offerSummary.avgPrice)}
                      </span>{" "}
                      تومان
                      {data.offerSummary.outOfBandCount > 0
                        ? ` · ${data.offerSummary.outOfBandCount.toLocaleString("fa-IR")} خارج بازه`
                        : ""}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      داخل بازه قیمت میدان
                    </p>
                  )}
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex flex-1 gap-1 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-black/[0.04]">
                  {(
                    [
                      ["farmerProducts", "محصولات"],
                      ["ads", "آگهی‌ها"],
                      ["supplierListings", "تأمین"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setTab(key);
                        if (key === "supplierListings") setShowOutOfBand(false);
                      }}
                      className={cn(
                        "flex-1 rounded-xl py-2.5 text-xs font-semibold transition",
                        tab === key
                          ? "bg-[#146b3a] text-white shadow-sm"
                          : "text-muted-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-2xl transition",
                    filtersOpen
                      ? "bg-[#146b3a] text-white"
                      : "bg-white text-muted-foreground shadow-sm ring-1 ring-black/[0.04]",
                  )}
                  aria-label="فیلتر"
                >
                  <Filter className="size-4" />
                </button>
              </div>

              {outOfBandCount > 0 && tab !== "supplierListings" ? (
                <div className="mb-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowOutOfBand((v) => !v)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition",
                      showOutOfBand
                        ? "bg-amber-100 text-amber-900"
                        : "bg-white text-muted-foreground shadow-sm ring-1 ring-black/[0.04]",
                    )}
                  >
                    {showOutOfBand
                      ? "بازگشت به هم‌تراز میدان"
                      : `خارج از بازه میدان (${outOfBandCount.toLocaleString("fa-IR")})`}
                  </button>
                </div>
              ) : null}

              {filtersOpen ? (
                <div className="compare-rise mb-3 space-y-2.5 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-black/[0.04]">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[11px] text-muted-foreground">
                      استان
                      <select
                        className="mt-1 h-10 w-full rounded-xl border-0 bg-[#eef3ec] px-2.5 text-xs outline-none ring-1 ring-black/[0.04]"
                        value={provinceId ?? ""}
                        onChange={(e) => {
                          const next = e.target.value
                            ? Number(e.target.value)
                            : null;
                          setProvinceId(next);
                          setCityId(undefined);
                        }}
                      >
                        <option value="">همه</option>
                        {provinces.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[11px] text-muted-foreground">
                      شهر
                      <select
                        className="mt-1 h-10 w-full rounded-xl border-0 bg-[#eef3ec] px-2.5 text-xs outline-none ring-1 ring-black/[0.04] disabled:opacity-50"
                        value={cityId ?? ""}
                        disabled={!provinceId}
                        onChange={(e) =>
                          setCityId(
                            e.target.value ? Number(e.target.value) : undefined,
                          )
                        }
                      >
                        <option value="">همه</option>
                        {cities.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setHasPriceOnly((v) => !v)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition",
                        hasPriceOnly
                          ? "bg-[#146b3a] text-white"
                          : "bg-[#eef3ec] text-muted-foreground",
                      )}
                    >
                      دارای قیمت
                    </button>
                    <button
                      type="button"
                      onClick={() => setVerifiedOnly((v) => !v)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition",
                        verifiedOnly
                          ? "bg-[#146b3a] text-white"
                          : "bg-[#eef3ec] text-muted-foreground",
                      )}
                    >
                      تأییدشده
                    </button>
                  </div>
                </div>
              ) : null}

              {offers.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-10 text-center">
                  <p className="text-sm text-muted-foreground">{emptyTabCopy[tab]}</p>
                  {!showOutOfBand && outOfBandCount > 0 && tab !== "supplierListings" ? (
                    <button
                      type="button"
                      onClick={() => setShowOutOfBand(true)}
                      className="text-[12px] font-bold text-amber-800 underline-offset-2 hover:underline"
                    >
                      ببین خارج از بازه ({outOfBandCount.toLocaleString("fa-IR")})
                    </button>
                  ) : alternateTabWithOffers ? (
                    <button
                      type="button"
                      onClick={() => setTab(alternateTabWithOffers)}
                      className="text-[12px] font-bold text-[#146b3a] underline-offset-2 hover:underline"
                    >
                      ببین {alternateTabLabel[alternateTabWithOffers]} (
                      {tabCounts[alternateTabWithOffers].toLocaleString("fa-IR")})
                    </button>
                  ) : data?.commodity.name ? (
                    <Link
                      href={`/compare/explore?q=${encodeURIComponent(data.commodity.name)}`}
                      className="inline-block text-[12px] font-bold text-[#146b3a] underline-offset-2 hover:underline"
                    >
                      کاوش گسترده‌تر در بازار
                    </Link>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-2">
                  {offers.map((offer, index) => {
                    const key = `${offer.sourceType}:${offer.id}`;
                    const selected = selectionKeys.has(key);
                    return (
                      <div
                        key={key}
                        className="compare-rise flex items-start gap-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/[0.04]"
                        style={{ animationDelay: `${index * 35}ms` }}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleSelect(offer)}
                          className={cn(
                            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border transition",
                            selected
                              ? "border-[#146b3a] bg-[#146b3a] text-white"
                              : "border-border text-muted-foreground",
                          )}
                          aria-label="افزودن به مقایسه"
                        >
                          {selected ? (
                            <Check className="size-3.5" />
                          ) : (
                            <GitCompareArrows className="size-3.5" />
                          )}
                        </button>
                        <Link
                          href={offer.href}
                          onClick={() =>
                            trackCompareEvent("offer_opened", {
                              sourceType: offer.sourceType,
                            })
                          }
                          className="flex min-w-0 flex-1 items-start gap-2.5 text-right"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              {offer.title}
                            </p>
                            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                              <SourceChip tone="offer">
                                {offer.sourceType === "farmer_product"
                                  ? "محصول"
                                  : offer.sourceType === "classified_ad"
                                    ? "آگهی"
                                    : "تأمین"}
                              </SourceChip>
                              {offer.cityName ? (
                                <span>{offer.cityName}</span>
                              ) : null}
                              {offer.trustLevel != null &&
                              offer.trustLevel >= 2 ? (
                                <span className="text-[#0f5c32]">تأییدشده</span>
                              ) : null}
                              {offer.isSpecialSale ? (
                                <SourceChip tone="promo">ویژه</SourceChip>
                              ) : null}
                            </p>
                            <p className="mt-2 text-xs font-bold tabular-nums text-[#0f5c32]">
                              {offer.price != null
                                ? `${formatCurrency(offer.price)} تومان`
                                : "نیازمند استعلام"}
                            </p>
                          </div>
                          <CompareThumb
                            src={offer.coverImage}
                            alt={offer.title}
                            kind={offerThumbKind(offer.sourceType)}
                            size="md"
                          />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {data.specialSales.length > 0 ? (
              <section>
                <h2 className="mb-2.5 compare-display text-[15px] font-bold">
                  فروش ویژه مرتبط
                </h2>
                <div className="flex gap-2.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {data.specialSales.map((sale) => (
                    <Link
                      key={sale.id}
                      href={sale.href}
                      className="min-w-[9.75rem] overflow-hidden rounded-2xl bg-gradient-to-br from-[#fff7f0] to-[#ffe8d6] shadow-sm ring-1 ring-[#d4a03a]/25"
                    >
                      <CompareThumb
                        src={sale.coverImage}
                        alt={sale.title}
                        kind="product"
                        size="sm"
                        className="!h-24 !w-full !rounded-none"
                      />
                      <div className="p-3">
                        <p className="line-clamp-2 text-xs font-bold text-[#5c3b12]">
                          {sale.title}
                        </p>
                        <p className="mt-2 text-[11px] font-bold text-[#a16207]">
                          {sale.price != null
                            ? `${formatCurrency(sale.price)} تومان`
                            : "ویژه"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </main>

      {selection.length > 0 ? (
        <div className="fixed inset-x-0 bottom-20 z-30 mx-auto flex max-w-md justify-center px-4">
          <button
            type="button"
            onClick={() => {
              trackCompareEvent("comparison_opened");
              router.push("/compare/tray");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#0f5c32] px-5 py-3 text-sm font-bold text-white shadow-xl shadow-[#0f5c32]/35 transition active:scale-[0.98]"
          >
            <GitCompareArrows className="size-4" />
            مقایسه {selection.length.toLocaleString("fa-IR")} مورد
          </button>
        </div>
      ) : null}

      <MobileTabBarWithSuspense />
    </div>
  );
};
