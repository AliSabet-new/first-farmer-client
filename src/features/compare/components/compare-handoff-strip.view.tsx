"use client";

import { Bell, BellOff, ChevronLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/components/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format-currency";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useCompareHandoffInsights } from "@/features/compare/api/use-compare.api";
import { useCompareQueryWatchlist } from "@/features/compare/api/use-compare-query-watchlist.api";
import type { MarketplacePrimaryGroup } from "@/features/compare/api/compare.types";
import { CompareThumb } from "@/features/compare/components/compare-thumb.view";
import { trackCompareEvent } from "@/features/compare/compare.analytics";

import "@/features/compare/compare-ui.css";

type CompareHandoffStripProps = {
  q: string;
  lane: MarketplacePrimaryGroup;
  /** Show when handoff landed with from=compare (or insights=1). */
  enabled: boolean;
};

export function CompareHandoffStrip({ q, lane, enabled }: CompareHandoffStripProps) {
  const needle = q.trim();
  const hasSession = useIsAuthenticated();
  const { data, isLoading } = useCompareHandoffInsights(needle, lane, enabled && Boolean(needle));
  const watchApi = useCompareQueryWatchlist(enabled && hasSession);

  if (!enabled || !needle) return null;

  const watched = watchApi.list.data?.find(
    (item) => item.query === needle && item.lane === lane,
  );
  const recommendations = data?.recommendations ?? [];
  const judgment =
    data?.judgment ??
    (recommendations.length === 0
      ? "پیشنهاد قوی نیست — همه نتایج مرتبط را در لیست پایین ببین."
      : null);
  const weak = Boolean(data?.summary.weak) || recommendations.length === 0;

  const toggleWatch = async () => {
    if (!hasSession) {
      window.location.assign(
        `/auth/signin?backlink=${encodeURIComponent(
          `${typeof window !== "undefined" ? window.location.pathname : "/"}?search=${encodeURIComponent(needle)}&from=compare`,
        )}`,
      );
      return;
    }
    try {
      if (watched) {
        await watchApi.remove.mutateAsync(watched.id);
        toast.message("از رصد این جستجو حذف شد");
      } else {
        await watchApi.add.mutateAsync({ query: needle, lane, notifyEnabled: true });
        trackCompareEvent("watchlist_item_added", { query: needle, lane });
        toast.success("رصد این جستجو فعال شد");
      }
    } catch {
      toast.error("ذخیره رصد ناموفق بود");
    }
  };

  if (isLoading) {
    return (
      <div className="mb-3 space-y-2" dir="rtl">
        <Skeleton className="h-8 w-40 rounded-xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <section className="mb-3 space-y-2" dir="rtl">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="compare-display text-[13px] font-bold text-foreground">پیشنهاد سیستم</p>
          <p className="text-[10px] text-muted-foreground">
            {weak
              ? "قضاوت محدود برای این جستجو"
              : recommendations.length === 1
                ? `۱ انتخاب قوی برای «${needle}»`
                : `تا ${recommendations.length.toLocaleString("fa-IR")} انتخاب برتر برای «${needle}»`}
          </p>
        </div>
        <button
          type="button"
          disabled={watchApi.add.isPending || watchApi.remove.isPending}
          onClick={() => void toggleWatch()}
          className="inline-flex items-center gap-1 rounded-full bg-[#e7f4ec] px-2.5 py-1.5 text-[10px] font-bold text-[#0f5c32] ring-1 ring-[#146b3a]/12 disabled:opacity-60"
        >
          {watchApi.add.isPending || watchApi.remove.isPending ? (
            <Loader2 className="size-3 animate-spin" />
          ) : watched ? (
            <BellOff className="size-3" />
          ) : (
            <Bell className="size-3" />
          )}
          {watched ? "در رصد" : "رصد کن"}
        </button>
      </div>

      {judgment ? (
        <p
          className={
            weak
              ? "rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-5 text-amber-900"
              : "rounded-xl bg-[#e7f4ec] px-3 py-2 text-[10px] leading-5 text-[#0f5c32]"
          }
        >
          {judgment}
        </p>
      ) : null}

      {data?.summary.sparseHint && data.summary.sparseHint !== judgment ? (
        <p className="rounded-xl bg-amber-50/80 px-3 py-2 text-[10px] leading-5 text-amber-900">
          {data.summary.sparseHint}
        </p>
      ) : null}

      {recommendations.length > 0 ? (
        <div className="space-y-2">
          {recommendations.map((rec, index) => (
            <Link
              key={rec.id}
              href={rec.href}
              onClick={() =>
                trackCompareEvent("offer_opened", {
                  sourceType: rec.sourceType,
                  from: "handoff_strip",
                })
              }
              className="compare-rise flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.99]"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <CompareThumb
                src={null}
                alt={rec.title}
                kind={
                  rec.sourceType === "classified_ad"
                    ? "ad"
                    : rec.sourceType === "farmer_product" || rec.sourceType === "promotion"
                      ? "product"
                      : "generic"
                }
                size="sm"
              />
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-xs font-bold text-foreground">{rec.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-muted-foreground">
                  {rec.reason}
                </p>
                {rec.price != null ? (
                  <p className="mt-1 text-[11px] font-bold tabular-nums text-[#0f5c32]">
                    {formatCurrency(rec.price)} تومان
                  </p>
                ) : null}
              </div>
              <ChevronLeft className="size-3.5 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
