"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  Info,
  Search,
  Trash2,
} from "lucide-react";
import { FaChartPie } from "react-icons/fa6";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { toast } from "sonner";

import { Link } from "@/components/link";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { useSearchSuggestions } from "@/features/search/api/use-search-suggestions.api";
import {
  fetchCompareResolve,
  useCompareHome,
  useCommoditySearch,
} from "@/features/compare/api/use-compare.api";
import { CompareThumb } from "@/features/compare/components/compare-thumb.view";
import {
  consumeCompareHandoffBounce,
  markCompareHandoff,
  trackCompareEvent,
} from "@/features/compare/compare.analytics";
import { pathForCompareResolve } from "@/features/compare/compare-resolve.utils";
import type { CompareRouteOption } from "@/features/compare/api/compare.types";
import {
  clearRecentCommodities,
  readRecentCommodities,
  type RecentCommodity,
} from "@/features/compare/compare.storage";

import "swiper/css";
import "swiper/css/free-mode";
import "@/features/compare/compare-ui.css";

export const CompareHomeView = () => {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [recent, setRecent] = useState<RecentCommodity[]>([]);
  const [resolving, setResolving] = useState(false);
  const [emptyHint, setEmptyHint] = useState(false);
  const [clarify, setClarify] = useState<{
    q: string;
    options: CompareRouteOption[];
  } | null>(null);
  const { data: home, isLoading } = useCompareHome();
  const { data: suggestions } = useSearchSuggestions();
  const { data: hits, isFetching: searching } = useCommoditySearch(q);

  useEffect(() => {
    trackCompareEvent("market_tab_opened");
    consumeCompareHandoffBounce();
    setRecent(readRecentCommodities());
  }, []);

  const hotTerms = useMemo(
    () => (suggestions?.terms ?? []).slice(0, 8),
    [suggestions?.terms],
  );

  const showDropdown =
    Boolean(q.trim()) && (searching || (hits != null && hits.length > 0));

  const goToTracked = (trackedItemId: number, name?: string) => {
    trackCompareEvent("commodity_selected", { trackedItemId });
    router.push(
      `/compare/${trackedItemId}${name ? `?name=${encodeURIComponent(name)}` : ""}`,
    );
  };

  const chooseClarify = (option: CompareRouteOption) => {
    trackCompareEvent("compare_clarify_chosen", {
      q: clarify?.q,
      lane: option.lane,
      label: option.label,
    });
    markCompareHandoff({
      q: clarify?.q ?? q,
      lane: String(option.lane),
      confidence: "low",
    });
    setClarify(null);
    router.push(option.href);
  };

  const routeByResolve = async (needle: string) => {
    trackCompareEvent("commodity_search_submitted");
    setResolving(true);
    setEmptyHint(false);
    setClarify(null);
    try {
      const result = await fetchCompareResolve(needle);
      trackCompareEvent("compare_resolve_routed", {
        destination: result.destination,
        confidence: result.confidence,
        lane: result.primaryLane,
        q: result.q,
      });

      if (result.destination === "clarify" && result.clarifyOptions?.length) {
        trackCompareEvent("compare_clarify_shown", {
          q: result.q,
          options: result.clarifyOptions.length,
        });
        setClarify({ q: result.q, options: result.clarifyOptions.slice(0, 2) });
        return;
      }

      const path = pathForCompareResolve(result);
      if (path) {
        if (result.destination === "handoff") {
          markCompareHandoff({
            q: result.q,
            lane: result.primaryLane,
            confidence: result.confidence,
          });
          if (result.confidence === "medium" && result.alternates?.[0]) {
            toast.message(`هم می‌تونی در ${result.alternates[0].label} ببینی`, {
              action: {
                label: "برو",
                onClick: () => router.push(result.alternates![0]!.href),
              },
            });
          }
        }
        router.push(path);
        return;
      }
      setEmptyHint(true);
      toast.message("نتیجه‌ای در میدان یا بازار پیدا نشد");
    } catch {
      toast.error("جستجو ناموفق بود");
    } finally {
      setResolving(false);
    }
  };

  const submitSearch = () => {
    const needle = q.trim();
    if (!needle || resolving) return;
    void routeByResolve(needle);
  };

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#eef3ec] pb-28"
      dir="rtl"
    >
      <section className="compare-hero-field relative overflow-hidden text-white">
        <div className="relative z-[1] px-4 pb-7 pt-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-medium tracking-[0.16em] text-white/65">
              اول‌کشاورز
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-lime-100 ring-1 ring-white/15">
              <span className="compare-pulse-dot size-1.5 rounded-full bg-lime-300" />
              قیمت میدان
            </span>
          </div>

          <h1 className="mt-5 compare-display text-[2.35rem] font-bold leading-[1.1] tracking-tight">
            نبض بازار
          </h1>
          <p className="mt-2 max-w-[18rem] text-[13px] leading-6 text-white/78">
            چه محصولی را می‌خواهی مقایسه کنی؟
          </p>

          <div
            className={cn(
              "compare-search-shell mt-5 flex items-center gap-2 rounded-2xl bg-white p-1.5 transition duration-300",
              searchFocused
                ? "shadow-xl shadow-black/25"
                : "shadow-lg shadow-black/20",
            )}
          >
            <Search className="ms-2.5 size-4 shrink-0 text-[#146b3a]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitSearch();
              }}
              placeholder="کالا، نهاده، آگهی…"
              className="h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/75"
              aria-label="جستجوی کالا"
            />
            <button
              type="button"
              onClick={submitSearch}
              disabled={resolving}
              className="h-11 shrink-0 rounded-xl bg-[#146b3a] px-3.5 text-xs font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
            >
              {resolving ? "…" : "مقایسه"}
            </button>
          </div>

          <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-white/12 px-3 py-2.5 ring-1 ring-white/15">
            <Info
              className="mt-0.5 size-3.5 shrink-0 text-lime-200/90"
              aria-hidden
            />
            <p className="text-[11px] leading-5 text-white/75">
              عبارت دقیق‌تر (مثل نام کالا) کمک می‌کند سیستم مستقیم‌تر و بهینه‌تر
              پیشنهاد بدهد.
            </p>
          </div>

          {showDropdown ? (
            <div className="compare-rise mt-2 overflow-hidden rounded-2xl border border-white/20 bg-white text-foreground shadow-xl shadow-black/20">
              {searching && !(hits && hits.length > 0) ? (
                <p className="px-3.5 py-3.5 text-xs text-muted-foreground">
                  در حال جستجو…
                </p>
              ) : (
                hits?.slice(0, 6).map((hit) => (
                  <button
                    key={hit.trackedItemId}
                    type="button"
                    onClick={() =>
                      goToTracked(hit.trackedItemId, hit.commodityName)
                    }
                    className="flex w-full items-center justify-between gap-2 border-b border-border/40 px-3.5 py-3 text-right last:border-0 active:bg-[#eef3ec]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CompareThumb
                        src={hit.commodityIcon}
                        alt={hit.commodityName}
                        kind="icon"
                        size="sm"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {hit.commodityName}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {hit.hubName}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-[#e7f4ec] px-2 py-0.5 text-[10px] font-bold text-[#146b3a]">
                      میدان
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : null}

          {clarify ? (
            <div className="compare-rise mt-2 rounded-2xl border border-white/20 bg-white/95 px-3.5 py-3 text-foreground shadow-lg">
              <p className="text-xs font-semibold text-foreground">
                برای «{clarify.q}» کدام مسیر را می‌خواهی؟
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                چند مسیر مرتبط پیدا شد — یکی را انتخاب کن.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {clarify.options.map((option) => (
                  <button
                    key={`${option.lane}-${option.href}`}
                    type="button"
                    onClick={() => chooseClarify(option)}
                    className="rounded-full bg-[#e7f4ec] px-3.5 py-1.5 text-[11px] font-bold text-[#0f5c32] ring-1 ring-[#146b3a]/15 transition active:scale-[0.97]"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {emptyHint ? (
            <div className="compare-rise mt-2 rounded-2xl border border-white/20 bg-white/95 px-3.5 py-3 text-foreground shadow-lg">
              <p className="text-xs text-muted-foreground">
                چیزی پیدا نشد. از این مسیرها ادامه بده:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link
                  href="/products"
                  className="rounded-full bg-[#e7f4ec] px-3 py-1 text-[11px] font-bold text-[#0f5c32]"
                >
                  محصولات
                </Link>
                <Link
                  href="/ads"
                  className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700"
                >
                  آگهی‌ها
                </Link>
                <Link
                  href="/inputs-suppliers"
                  className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700"
                >
                  نهاده‌ها
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <svg
          className="relative z-[1] -mb-px block w-full text-[#eef3ec]"
          viewBox="0 0 400 22"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            fill="currentColor"
            d="M0 14 C90 0 150 22 230 10 C310 0 360 16 400 8 L400 22 L0 22 Z"
          />
        </svg>
      </section>

      <main className="relative z-[1] space-y-5 px-4 pb-6 pt-1">
        {hotTerms.length > 0 && !q.trim() ? (
          <section className="compare-rise">
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <h2 className="compare-display text-[15px] font-bold text-foreground">
                پرطرفدار
              </h2>
            </div>
            <div className="-mx-4 overflow-x-clip px-4">
              <Swiper
                modules={[FreeMode]}
                dir="rtl"
                grabCursor
                freeMode={{ enabled: true, momentumRatio: 0.55 }}
                spaceBetween={8}
                slidesPerView="auto"
                threshold={4}
                touchAngle={40}
                preventClicks
                preventClicksPropagation
                className="overflow-visible! [&_.swiper-slide]:w-auto!"
              >
                {hotTerms.map((term) => (
                  <SwiperSlide key={term} className="w-auto!">
                    <button
                      type="button"
                      disabled={resolving}
                      onClick={() => void routeByResolve(term)}
                      className="shrink-0 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-[#0f5c32] shadow-sm ring-1 ring-[#146b3a]/10 transition active:scale-[0.97] disabled:opacity-60"
                    >
                      {term}
                    </button>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </section>
        ) : null}

        {recent.length > 0 ? (
          <section className="compare-rise">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="compare-display text-[15px] font-bold text-foreground">
                ادامه مقایسه
              </h2>
              <button
                type="button"
                onClick={() => {
                  clearRecentCommodities();
                  setRecent([]);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground"
              >
                <Trash2 className="size-3" />
                پاک کردن
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {recent.map((item) => (
                <button
                  key={item.trackedItemId}
                  type="button"
                  onClick={() => goToTracked(item.trackedItemId, item.name)}
                  className="shrink-0 rounded-2xl bg-white px-3.5 py-2.5 text-xs font-semibold text-foreground shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.97]"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#146b3a] text-white shadow-sm shadow-[#146b3a]/25">
              <FaChartPie className="size-3.5" />
            </span>
            <div>
              <h2 className="compare-display text-[15px] font-bold text-foreground">
                نبض امروز
              </h2>
              <p className="text-[10px] text-muted-foreground">
                بزرگ‌ترین حرکت‌های میدان
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-[4.5rem] w-full rounded-[1.25rem]"
                />
              ))}
            </div>
          ) : !home?.movers?.length ? (
            <div className="rounded-[1.25rem] border border-dashed border-[#146b3a]/18 bg-white/80 px-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                هنوز حرکت قیمت معتبری نیست.
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground/80">
                از جستجو یک کالا انتخاب کن.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[1.35rem] bg-white shadow-sm ring-1 ring-black/[0.04]">
              {home.movers.map((item, index) => {
                const up = (item.changePercent ?? 0) > 0;
                const down = (item.changePercent ?? 0) < 0;
                return (
                  <button
                    key={item.trackedItemId}
                    type="button"
                    onClick={() =>
                      goToTracked(item.trackedItemId, item.commodityName)
                    }
                    className={cn(
                      "compare-rise flex w-full items-center gap-3 px-3.5 py-3.5 text-right transition active:bg-[#f3f6f1]",
                      index > 0 && "border-t border-[#eef3ec]",
                    )}
                    style={{ animationDelay: `${index * 40}ms` }}
                  >
                    <CompareThumb
                      src={item.commodityIcon}
                      alt={item.commodityName}
                      kind="icon"
                      size="md"
                      className="!size-12 !rounded-xl"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">
                        {item.commodityName}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {item.hubName}
                        {item.maxPrice != null
                          ? ` · ${formatCurrency(item.maxPrice)} تومان`
                          : ""}
                      </span>
                    </span>
                    {item.changePercent != null ? (
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[12px] font-bold tabular-nums",
                          up && "bg-rose-50 text-rose-700",
                          down && "bg-[#e7f4ec] text-[#0f5c32]",
                          !up && !down && "bg-muted text-muted-foreground",
                        )}
                      >
                        {up ? <ArrowUpRight className="size-3.5" /> : null}
                        {down ? <ArrowDownRight className="size-3.5" /> : null}
                        {Math.abs(item.changePercent).toLocaleString("fa-IR")}٪
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
