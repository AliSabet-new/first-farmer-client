"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCommoditySearch,
  useCompareResolve,
} from "@/features/compare/api/use-compare.api";
import { CompareThumb } from "@/features/compare/components/compare-thumb.view";
import {
  markCompareHandoff,
  trackCompareEvent,
} from "@/features/compare/compare.analytics";
import { pathForCompareResolve } from "@/features/compare/compare-resolve.utils";
import "@/features/compare/compare-ui.css";

/** Market picker + clarify for ambiguous non-hub resolves. */
export const CompareSearchView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = searchParams.get("q") ?? "";
  const [q, setQ] = useState(initial);
  const { data: resolve, isFetching: resolving } = useCompareResolve(q);
  const { data: hits, isFetching, isError } = useCommoditySearch(q);

  const title = useMemo(() => (q.trim() ? `انتخاب «${q.trim()}»` : "انتخاب کالا"), [q]);

  const showPicker = Boolean(q.trim()) && resolve?.destination === "picker";
  const showClarify =
    Boolean(q.trim()) &&
    resolve?.destination === "clarify" &&
    (resolve.clarifyOptions?.length ?? 0) > 0;

  useEffect(() => {
    if (!q.trim() || !resolve || resolving) return;
    if (resolve.destination === "picker" || resolve.destination === "clarify") return;

    const path = pathForCompareResolve(resolve);
    if (path) {
      trackCompareEvent("compare_resolve_routed", {
        destination: resolve.destination,
        confidence: resolve.confidence,
        lane: resolve.primaryLane,
        q: resolve.q,
      });
      if (resolve.destination === "handoff") {
        markCompareHandoff({
          q: resolve.q,
          lane: resolve.primaryLane,
          confidence: resolve.confidence,
        });
      }
      router.replace(path);
      return;
    }
    if (resolve.destination === "empty") {
      router.replace("/compare");
    }
  }, [q, resolve, resolving, router]);

  useEffect(() => {
    if (showClarify && resolve) {
      trackCompareEvent("compare_clarify_shown", {
        q: resolve.q,
        options: resolve.clarifyOptions?.length ?? 0,
      });
    }
  }, [showClarify, resolve]);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#eef3ec] pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-[#146b3a]/10 bg-[#eef3ec]/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/compare")}
            className="flex size-9 items-center justify-center rounded-full bg-white/80 text-[#146b3a] shadow-sm ring-1 ring-black/[0.04]"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="flex-1 truncate text-center compare-display text-[15px] font-bold">{title}</h1>
          <span className="size-9" />
        </div>
        <div className="px-3 pb-3">
          <div className="compare-search-shell flex items-center gap-2 rounded-2xl bg-white px-3 shadow-sm ring-1 ring-black/[0.04] transition duration-300">
            <Search className="size-4 text-[#146b3a]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="نام کالا یا نیاز خرید…"
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
              aria-label="جستجوی کالا"
              autoFocus
            />
          </div>
        </div>
      </header>

      <main className="space-y-2 px-4 py-4">
        {!q.trim() ? (
          <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white/70 px-4 py-12 text-center text-sm text-muted-foreground">
            وقتی چند کالای میدان شبیه هم باشند، اینجا یکی را انتخاب کن.
          </p>
        ) : resolving || (q.trim() && !showPicker && !showClarify && !isError) ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[4.25rem] w-full rounded-2xl" />
          ))
        ) : isError ? (
          <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-12 text-center text-sm text-muted-foreground">
            جستجو ناموفق بود. دوباره تلاش کن.
          </p>
        ) : showClarify ? (
          <>
            <p className="px-1 text-[12px] text-muted-foreground">
              برای «{resolve?.q}» چند مسیر مرتبط پیدا شد — یکی را انتخاب کن.
            </p>
            {resolve?.clarifyOptions?.slice(0, 2).map((option, index) => (
              <button
                key={`${option.lane}-${option.href}`}
                type="button"
                onClick={() => {
                  trackCompareEvent("compare_clarify_chosen", {
                    q: resolve.q,
                    lane: option.lane,
                    label: option.label,
                  });
                  markCompareHandoff({
                    q: resolve.q,
                    lane: String(option.lane),
                    confidence: "low",
                  });
                  router.push(option.href);
                }}
                className="compare-rise flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-right shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.99]"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{option.label}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">
                    مسیر خرید پیشنهادی
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-[#e7f4ec] px-2.5 py-1 text-[10px] font-bold text-[#0f5c32]">
                  انتخاب
                </span>
              </button>
            ))}
          </>
        ) : showPicker && isFetching ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[4.25rem] w-full rounded-2xl" />
          ))
        ) : showPicker && !hits?.length ? (
          <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-12 text-center text-sm text-muted-foreground">
            کالای میدان پیدا نشد.
          </p>
        ) : showPicker ? (
          <>
            <p className="px-1 text-[12px] text-muted-foreground">
              چند کالای میدان پیدا شد — یکی را برای نبض بازار انتخاب کن.
            </p>
            {hits?.map((hit, index) => (
              <button
                key={hit.trackedItemId}
                type="button"
                onClick={() => {
                  trackCompareEvent("commodity_selected", { trackedItemId: hit.trackedItemId });
                  router.push(
                    hit.href ??
                      `/compare/${hit.trackedItemId}?name=${encodeURIComponent(hit.commodityName)}`,
                  );
                }}
                className="compare-rise flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-right shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.99]"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <CompareThumb
                    src={hit.commodityIcon}
                    alt={hit.commodityName}
                    kind="icon"
                    size="md"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{hit.commodityName}</span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {hit.hubName}
                      {hit.variantName ? ` · ${hit.variantName}` : ""}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-[#e7f4ec] px-2.5 py-1 text-[10px] font-bold text-[#0f5c32]">
                  میدان
                </span>
              </button>
            ))}
          </>
        ) : null}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
