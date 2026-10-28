"use client";

import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format-currency";
import { formatPriceDate } from "@/features/prices/api/market-price.utils";
import type { HistoryPoint } from "@/features/compare/api/compare.types";

import "@/features/compare/compare-ui.css";

type ComparePriceChartProps = {
  points: HistoryPoint[];
  days: 7 | 30 | 90;
  onDaysChange: (days: 7 | 30 | 90) => void;
  hasGaps?: boolean;
  className?: string;
};

type ChartRow = {
  key: string;
  label: string;
  min: number;
  band: number;
  max: number;
  reference: number | null;
  changePercent: number | null;
};

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartRow }>;
}) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;
  return (
    <div className="min-w-[10.5rem] rounded-2xl border border-[#146b3a]/10 bg-white/95 p-3 text-right shadow-xl backdrop-blur-sm" dir="rtl">
      <p className="mb-2 text-[11px] font-bold text-foreground">{row.label}</p>
      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#0f5c32]">کمینه</span>
          <span className="font-bold tabular-nums">{formatCurrency(row.min)}</span>
        </div>
        {row.reference != null ? (
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#a16207]">مرجع</span>
            <span className="font-bold tabular-nums text-[#a16207]">
              {formatCurrency(row.reference)}
            </span>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-4">
          <span className="text-rose-700">بیشینه</span>
          <span className="font-bold tabular-nums">{formatCurrency(row.max)}</span>
        </div>
      </div>
    </div>
  );
}

export const ComparePriceChart = ({
  points,
  days,
  onDaysChange,
  hasGaps,
  className,
}: ComparePriceChartProps) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const series = useMemo(() => {
    const rows: ChartRow[] = [];
    for (const p of [...points].reverse()) {
      const max = p.maxPrice ?? p.price;
      const min = p.minPrice ?? max;
      if (max == null || max <= 0) continue;
      const safeMin = min != null && min > 0 ? Math.min(min, max) : max;
      const safeMax = Math.max(safeMin, max);
      rows.push({
        key: p.observedAt,
        label: formatPriceDate(p.observedAt) ?? p.observedAt,
        min: safeMin,
        max: safeMax,
        band: Math.max(safeMax - safeMin, 0),
        reference: p.referencePrice != null && p.referencePrice > 0 ? p.referencePrice : null,
        changePercent: p.changePercent,
      });
    }
    return rows;
  }, [points]);

  const first = series[0];
  const latest = series[series.length - 1];
  const active = activeIndex != null ? series[activeIndex] : latest;

  const refDelta =
    first?.reference != null && latest?.reference != null
      ? latest.reference - first.reference
      : first && latest
        ? latest.max - first.max
        : null;
  const refDeltaPct =
    first?.reference != null && latest?.reference != null && first.reference > 0
      ? ((latest.reference - first.reference) / first.reference) * 100
      : first && latest && first.max > 0
        ? ((latest.max - first.max) / first.max) * 100
        : null;

  const yDomain = useMemo(() => {
    if (!series.length) return [0, 1] as [number, number];
    const vals = series.flatMap((r) =>
      [r.min, r.max, r.reference].filter((v): v is number => v != null && v > 0),
    );
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.12, hi * 0.02, 1);
    return [Math.max(0, lo - pad), hi + pad] as [number, number];
  }, [series]);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-[1.35rem] bg-white shadow-sm ring-1 ring-black/[0.05]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 px-4 pb-2 pt-4">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-[#146b3a]/70">روند ثبت‌شده</p>
          <h3 className="compare-display mt-0.5 text-[15px] font-bold text-foreground">
            نمودار قیمت میدان
          </h3>
        </div>
        {refDeltaPct != null ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
              refDeltaPct > 0 && "bg-rose-50 text-rose-700",
              refDeltaPct < 0 && "bg-[#e7f4ec] text-[#0f5c32]",
              refDeltaPct === 0 && "bg-muted text-muted-foreground",
            )}
          >
            {refDeltaPct > 0 ? <ArrowUpRight className="size-3.5" /> : null}
            {refDeltaPct < 0 ? <ArrowDownRight className="size-3.5" /> : null}
            {Math.abs(refDeltaPct).toLocaleString("fa-IR", { maximumFractionDigits: 1 })}٪
          </span>
        ) : null}
      </div>

      <div className="px-4">
        <div className="flex gap-1 rounded-2xl bg-[#f3f6f1] p-1">
          {([7, 30, 90] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDaysChange(d)}
              className={cn(
                "flex-1 rounded-xl py-2.5 text-[11px] font-bold transition",
                days === d
                  ? "bg-white text-[#0f5c32] shadow-sm ring-1 ring-black/[0.04]"
                  : "text-muted-foreground",
              )}
            >
              {d.toLocaleString("fa-IR")} روز
            </button>
          ))}
        </div>
      </div>

      {series.length < 2 ? (
        <p className="px-4 py-14 text-center text-sm text-muted-foreground">
          تاریخچه کافی برای رسم نمودار موجود نیست.
          {hasGaps ? " برخی روزها بدون ثبت هستند." : ""}
        </p>
      ) : (
        <>
          <div className="mx-4 mt-3 rounded-2xl bg-gradient-to-b from-[#f7faf6] to-white px-1 pb-1 pt-3 ring-1 ring-[#146b3a]/06">
            {activeIndex != null && active ? (
              <div className="mb-1 px-3 text-center">
                <p className="text-[10px] text-muted-foreground">{active.label}</p>
                <p className="compare-display mt-0.5 text-xl font-black tabular-nums text-[#0f5c32]">
                  {formatCurrency(active.reference ?? active.max)}
                  <span className="ms-1 text-xs font-bold text-[#0f5c32]/60">تومان</span>
                </p>
              </div>
            ) : null}

            <div className="h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={series}
                  margin={{ top: 12, right: 8, left: 0, bottom: 4 }}
                  onMouseMove={(state) => {
                    if (state?.activeTooltipIndex != null) {
                      setActiveIndex(Number(state.activeTooltipIndex));
                    }
                  }}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  <defs>
                    <linearGradient id="compareBandFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#17a561" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#17a561" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="compareRefStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#d4a03a" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 6"
                    vertical={false}
                    stroke="#146b3a"
                    strokeOpacity={0.08}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={28}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    domain={yDomain}
                    width={52}
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      Number(v).toLocaleString("fa-IR", { notation: "compact" })
                    }
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ stroke: "#146b3a", strokeOpacity: 0.2, strokeWidth: 1 }}
                  />
                  {/* Transparent base (min) + stacked band → visual min→max corridor */}
                  <Area
                    type="monotone"
                    dataKey="min"
                    stackId="range"
                    stroke="none"
                    fill="transparent"
                    isAnimationActive
                    animationDuration={700}
                  />
                  <Area
                    type="monotone"
                    dataKey="band"
                    stackId="range"
                    stroke="none"
                    fill="url(#compareBandFill)"
                    isAnimationActive
                    animationDuration={700}
                  />
                  <Line
                    type="monotone"
                    dataKey="reference"
                    stroke="url(#compareRefStroke)"
                    strokeWidth={2.6}
                    dot={false}
                    activeDot={{
                      r: 5,
                      fill: "#d4a03a",
                      stroke: "#fff",
                      strokeWidth: 2,
                    }}
                    connectNulls
                    isAnimationActive
                    animationDuration={900}
                  />
                  <Line
                    type="monotone"
                    dataKey="max"
                    stroke="#146b3a"
                    strokeWidth={1.4}
                    strokeDasharray="4 4"
                    dot={false}
                    activeDot={false}
                    isAnimationActive
                    animationDuration={800}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef3ec] px-4 py-3 text-[10px] text-muted-foreground">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#17a561]/30 ring-1 ring-[#17a561]/40" />
                بازه
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-[#d4a03a]" />
                مرجع
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-px w-4 border-t border-dashed border-[#146b3a]" />
                بیشینه
              </span>
            </div>
            {refDelta != null ? (
              <span
                className={cn(
                  "font-bold",
                  refDelta > 0 && "text-rose-700",
                  refDelta < 0 && "text-[#0f5c32]",
                )}
              >
                {refDelta > 0 ? "+" : ""}
                {formatCurrency(refDelta)}
                {hasGaps ? " · ناقص" : ""}
              </span>
            ) : hasGaps ? (
              <span>برخی روزها بدون ثبت</span>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
};
