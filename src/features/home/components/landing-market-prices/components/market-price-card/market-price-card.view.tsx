"use client";

import { Triangle } from "lucide-react";
import { Image } from "@/components/app-image";
import { useEffect, useState } from "react";

import { Link } from "@/components/link";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

import type { MarketPriceCardProps } from "@/features/home/components/landing-market-prices/components/market-price-card/types";

const ROTATE_LABELS = ["max", "min", "hub"] as const;

export const MarketPriceCard = ({
  item,
  isActive = false,
}: MarketPriceCardProps) => {
  const [rotateIndex, setRotateIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  const isSupplyDemand = item.isSupplyDemand;
  const changePercent = isSupplyDemand ? null : item.changePercent;
  const hasChangeRate = changePercent != null;
  const isPositive = (changePercent ?? 0) >= 0;
  const changePercentText = hasChangeRate ? `${Math.abs(changePercent).toFixed(2)}%` : "";

  // Only tick while active — inactive cards always show the first label (derived, no reset effect).
  useEffect(() => {
    if (!isActive || isSupplyDemand) return;

    let fadeTimeout: ReturnType<typeof setTimeout> | undefined;

    const interval = setInterval(() => {
      setIsFading(true);
      fadeTimeout = setTimeout(() => {
        setRotateIndex((prev) => (prev + 1) % ROTATE_LABELS.length);
        setIsFading(false);
      }, 300);
    }, 3000);

    return () => {
      clearInterval(interval);
      if (fadeTimeout) clearTimeout(fadeTimeout);
    };
  }, [isActive, isSupplyDemand]);

  const displayIndex = isActive ? rotateIndex : 0;
  const displayFading = isActive ? isFading : false;

  const rotateLabel =
    ROTATE_LABELS[displayIndex] === "max" && !isSupplyDemand
      ? `حداکثر: ${formatCurrency(item.maxPrice)} ت`
      : ROTATE_LABELS[displayIndex] === "min" && !isSupplyDemand
        ? `حداقل: ${formatCurrency(item.minPrice)} ت`
        : item.hubName === "صادراتی"
          ? "ممتاز · صادراتی"
          : `میدان ${item.hubName}`;

  return (
    <Link
      href="/prices"
      className="group block h-full overflow-hidden rounded-2xl bg-card p-3 ring-1 ring-border/70 transition duration-200 hover:ring-primary/25 hover:shadow-[0_12px_28px_-18px_rgba(0,140,69,0.45)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {item.iconUrl ? (
            <div className="relative size-11 shrink-0 overflow-hidden rounded-full ring-2 ring-background shadow-sm">
              <Image
                src={item.iconUrl}
                alt={item.name}
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {item.name.slice(0, 1)}
            </div>
          )}

          <div className="min-w-0 text-right">
            <h3 className="truncate text-[13px] font-bold text-foreground">
              {item.name}
            </h3>
            <p
              className={cn(
                "mt-0.5 truncate text-[11px] text-muted-foreground transition-opacity duration-300",
                displayFading ? "opacity-0" : "opacity-100",
              )}
            >
              {rotateLabel}
            </p>
          </div>
        </div>

        {hasChangeRate ? (
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            {item.changeType === "latest-official" ? (
              <span className="text-[9px] font-medium text-muted-foreground">
                نسبت به آخرین نرخ رسمی
              </span>
            ) : null}
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
                isPositive
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-rose-500/10 text-rose-600",
              )}
            >
              {changePercentText}
              {changePercent !== 0 ? (
                isPositive ? (
                  <Triangle size={8} fill="currentColor" />
                ) : (
                  <Triangle size={8} fill="currentColor" className="rotate-180" />
                )
              ) : null}
            </span>
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 border-t border-border/60 pt-2.5">
        {isSupplyDemand ? (
          <span className="w-full text-center text-[15px] font-bold tracking-tight text-primary">
            عرضه و تقاضا
          </span>
        ) : (
          <>
            <span className="text-[11px] text-muted-foreground">تخمین میانگین قیمت میدان</span>
            <span className="text-[15px] font-bold tracking-tight text-primary">
              {formatCurrency(item.referencePrice)}
              <span className="ms-1 text-[10px] font-medium text-muted-foreground">تومان</span>
            </span>
          </>
        )}
      </div>
    </Link>
  );
};
