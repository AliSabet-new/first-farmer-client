"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  Scale,
  Store,
  Tags,
} from "lucide-react";

import { Link } from "@/components/link";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { useCompareMarketplace } from "@/features/compare/api/use-compare.api";
import type { CompareOfferSummary } from "@/features/compare/api/compare.types";
import { CompareThumb } from "@/features/compare/components/compare-thumb.view";
import { trackCompareEvent } from "@/features/compare/compare.analytics";

import "@/features/compare/compare-ui.css";

type ExploreGroupKey =
  | "products"
  | "ads"
  | "inputsSuppliers"
  | "equipmentSuppliers"
  | "productSuppliers";

function OfferRow({ offer, index }: { offer: CompareOfferSummary; index: number }) {
  return (
    <Link
      href={offer.href}
      onClick={() => trackCompareEvent("offer_opened", { sourceType: offer.sourceType })}
      className="compare-rise flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-black/[0.04] transition active:scale-[0.99]"
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <CompareThumb
        src={offer.coverImage}
        alt={offer.title}
        kind={
          offer.sourceType === "classified_ad"
            ? "ad"
            : offer.sourceType === "farmer_product"
              ? "product"
              : "generic"
        }
        size="md"
      />
      <div className="min-w-0 flex-1 text-right">
        <p className="truncate text-sm font-bold text-foreground">{offer.title}</p>
        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          {offer.cityName ? <span>{offer.cityName}</span> : null}
          {offer.trustLevel != null && offer.trustLevel >= 2 ? (
            <span className="rounded-full bg-[#e7f4ec] px-1.5 py-0.5 text-[9px] font-bold text-[#0f5c32]">
              تأییدشده
            </span>
          ) : null}
        </p>
        <p className="mt-2 text-xs font-bold tabular-nums text-[#0f5c32]">
          {offer.price != null ? `${formatCurrency(offer.price)} تومان` : "نیازمند استعلام"}
        </p>
      </div>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export const CompareExploreView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") ?? "").trim();
  const { data, isLoading, isError } = useCompareMarketplace(q);
  const [group, setGroup] = useState<ExploreGroupKey>("products");

  useEffect(() => {
    if (q) trackCompareEvent("marketplace_pulse_opened", { q });
  }, [q]);

  const groupTabs = useMemo(() => {
    if (!data) return [] as Array<{ key: ExploreGroupKey; label: string; count: number }>;
    const g = data.groups;
    return (
      [
        { key: "products" as const, label: "محصولات", count: g.products.length },
        { key: "ads" as const, label: "آگهی‌ها", count: g.ads.length },
        { key: "inputsSuppliers" as const, label: "نهاده", count: g.inputsSuppliers.length },
        { key: "equipmentSuppliers" as const, label: "تجهیزات", count: g.equipmentSuppliers.length },
        { key: "productSuppliers" as const, label: "تأمین", count: g.productSuppliers.length },
      ] as const
    ).filter((t) => t.count > 0);
  }, [data]);

  useEffect(() => {
    if (groupTabs.length === 0) return;
    if (!groupTabs.some((t) => t.key === group)) {
      setGroup(groupTabs[0]!.key);
    }
  }, [groupTabs, group]);

  const activeRows = data?.groups[group] ?? [];
  const hasAnyGroup = groupTabs.length > 0;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#eef3ec] pb-28" dir="rtl">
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
              <p className="text-[10px] font-medium tracking-[0.14em] text-white/55">نبض بازار</p>
              <h1 className="truncate compare-display text-[17px] font-bold">
                {q ? `«${q}»` : "کاوش بازار"}
              </h1>
            </div>
            <span className="size-9" />
          </div>

          <div className="mt-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-[10px] font-bold text-amber-100 ring-1 ring-amber-200/25">
                <span className="compare-pulse-dot size-1.5 rounded-full bg-amber-200" />
                بدون مرجع میدان
              </span>
              <p className="mt-2.5 max-w-[16rem] text-[12px] leading-5 text-white/75">
                پیشنهادها از محصولات، آگهی‌ها و تأمین‌کننده‌های زنده بازار
              </p>
            </div>
            <div className="compare-soft-glow flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
              <Store className="size-5 text-lime-200" />
            </div>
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
        {!q ? (
          <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-12 text-center text-sm text-muted-foreground">
            عبارتی برای کاوش بازار انتخاب نشده است.
          </p>
        ) : isLoading ? (
          <>
            <Skeleton className="h-28 w-full rounded-[1.35rem]" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </>
        ) : isError ? (
          <p className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-12 text-center text-sm text-muted-foreground">
            بارگذاری ناموفق بود.
          </p>
        ) : data ? (
          <>
            <section className="compare-rise overflow-hidden rounded-[1.35rem] bg-white shadow-sm ring-1 ring-black/[0.05]">
              <div className="grid grid-cols-3 gap-px bg-[#eef3ec]">
                <div className="bg-white px-2.5 py-3.5 text-center">
                  <p className="text-[10px] font-semibold text-[#a16207]/80">میانگین</p>
                  <p className="mt-1.5 text-[13px] font-black tabular-nums text-[#a16207]">
                    {data.summary.avgPrice != null ? formatCurrency(data.summary.avgPrice) : "—"}
                  </p>
                  <p className="mt-1 text-[9px] text-muted-foreground">تومان</p>
                </div>
                <div className="bg-white px-2.5 py-3.5 text-center">
                  <p className="text-[10px] font-semibold text-[#0f5c32]/70">دارای قیمت</p>
                  <p className="mt-1.5 text-[13px] font-black tabular-nums text-[#0f5c32]">
                    {data.summary.pricedCount.toLocaleString("fa-IR")}
                  </p>
                  <p className="mt-1 text-[9px] text-muted-foreground">مورد</p>
                </div>
                <div className="bg-white px-2.5 py-3.5 text-center">
                  <p className="text-[10px] font-semibold text-slate-500">کل نتایج</p>
                  <p className="mt-1.5 text-[13px] font-black tabular-nums text-slate-700">
                    {(
                      data.summary.productCount +
                      data.summary.adCount +
                      data.summary.inputsCount +
                      data.summary.equipmentCount +
                      data.summary.productSupplierCount
                    ).toLocaleString("fa-IR")}
                  </p>
                  <p className="mt-1 text-[9px] text-muted-foreground">منبع</p>
                </div>
              </div>
            </section>

            {data.warnings.length > 0 ? (
              <div className="space-y-2">
                {data.warnings.map((w) => (
                  <p
                    key={w.id}
                    className="rounded-xl bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-900 ring-1 ring-amber-200/80"
                  >
                    {w.message}
                  </p>
                ))}
              </div>
            ) : null}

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
                      trackCompareEvent("recommendation_clicked", { type: rec.type, id: rec.id })
                    }
                    className="compare-rise compare-rec-card group flex items-start gap-3 rounded-2xl bg-white p-3.5 pe-3 ps-4 shadow-sm ring-1 ring-[#146b3a]/10 transition hover:ring-[#146b3a]/30"
                    style={{ animationDelay: `${index * 45}ms` }}
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#e7f4ec] text-[11px] font-black text-[#0f5c32]">
                      {(index + 1).toLocaleString("fa-IR")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-foreground">{rec.title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{rec.reason}</p>
                      {rec.price != null ? (
                        <p className="mt-2 text-xs font-bold tabular-nums text-[#0f5c32]">
                          {formatCurrency(rec.price)} تومان
                        </p>
                      ) : null}
                    </div>
                    <ChevronLeft className="mt-1 size-4 shrink-0 text-muted-foreground transition group-hover:text-[#146b3a]" />
                  </Link>
                ))}
              </section>
            ) : null}

            {!hasAnyGroup ? (
              <div className="space-y-3 rounded-2xl border border-dashed border-[#146b3a]/20 bg-white px-4 py-10 text-center">
                <Package className="mx-auto size-8 text-[#146b3a]/35" />
                <p className="text-sm text-muted-foreground">نتیجه‌ای در بازار پیدا نشد.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Link
                    href="/products"
                    className="rounded-full bg-[#e7f4ec] px-3.5 py-1.5 text-[11px] font-bold text-[#0f5c32]"
                  >
                    محصولات
                  </Link>
                  <Link
                    href="/ads"
                    className="rounded-full bg-slate-100 px-3.5 py-1.5 text-[11px] font-bold text-slate-700"
                  >
                    آگهی‌ها
                  </Link>
                  <Link
                    href="/inputs-suppliers"
                    className="rounded-full bg-slate-100 px-3.5 py-1.5 text-[11px] font-bold text-slate-700"
                  >
                    نهاده‌ها
                  </Link>
                </div>
              </div>
            ) : (
              <section className="space-y-3">
                <div className="flex items-center gap-2 px-0.5">
                  <Tags className="size-3.5 text-[#146b3a]" />
                  <h2 className="compare-display text-[15px] font-bold">بازار مرتبط</h2>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {groupTabs.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setGroup(tab.key)}
                      className={cn(
                        "shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold transition",
                        group === tab.key
                          ? "bg-[#146b3a] text-white shadow-md shadow-[#146b3a]/25"
                          : "bg-white text-muted-foreground shadow-sm ring-1 ring-black/[0.04]",
                      )}
                    >
                      {tab.label}{" "}
                      <span className="opacity-80">
                        ({tab.count.toLocaleString("fa-IR")})
                      </span>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  {activeRows.map((offer, index) => (
                    <OfferRow key={`${group}-${offer.id}`} offer={offer} index={index} />
                  ))}
                </div>

                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <Link
                    href="/products"
                    className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#0f5c32] shadow-sm ring-1 ring-black/[0.04]"
                  >
                    همه محصولات
                  </Link>
                  <Link
                    href="/ads"
                    className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm ring-1 ring-black/[0.04]"
                  >
                    همه آگهی‌ها
                  </Link>
                  <Link
                    href="/inputs-suppliers"
                    className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm ring-1 ring-black/[0.04]"
                  >
                    همه نهاده‌ها
                  </Link>
                </div>
              </section>
            )}
          </>
        ) : null}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
