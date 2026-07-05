"use client";

import Image from "next/image";
import { ChevronDown, Info, Triangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { formatPriceAmount } from "@/features/prices/api/market-price.utils";
import type { MarketPriceItem } from "@/features/prices/api/market-price.types";

type PriceCardProps = {
  item: MarketPriceItem;
  isExpired?: boolean;
};

const changeTone = (value: number) => {
  if (value > 0) {
    return {
      text: "text-green-500",
      bg: "bg-green-500/10",
      fill: "#16a34a",
    };
  }

  if (value < 0) {
    return {
      text: "text-red-500",
      bg: "bg-red-500/10",
      fill: "#dc2626",
    };
  }

  return {
    text: "text-gray-500",
    bg: "bg-gray-100",
    fill: "#6b7280",
  };
};

export const PriceCard = ({ item, isExpired = false }: PriceCardProps) => {
  const [expanded, setExpanded] = useState(true);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLButtonElement>(null);

  const roundedChange = Math.abs(Math.round(item.changePercent));
  const tone = changeTone(item.changePercent);
  const initial = item.title.charAt(0) || "ق";

  useEffect(() => {
    if (!showTooltip) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        tooltipRef.current?.contains(target) ||
        infoRef.current?.contains(target)
      ) {
        return;
      }

      setShowTooltip(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showTooltip]);

  return (
    <article
      className={cn(
        "relative flex w-full flex-col rounded-2xl border bg-white p-2.5 shadow-md transition-shadow hover:shadow-lg",
        isExpired ? "border-red-200 bg-red-50/30" : "border-gray-200",
      )}
    >
      {isExpired ? (
        <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
          منقضی
        </span>
      ) : null}

      <div className="flex w-full items-center">
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md bg-gray-100">
          {item.iconUrl ? (
            <Image src={item.iconUrl} alt={item.title} fill sizes="32px" className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-bold text-gray-400">
              {initial}
            </div>
          )}
        </div>
        <h3 className="mx-2 flex-1 text-sm font-semibold text-gray-900">{item.title}</h3>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2 rounded-full border px-4 py-2 text-xs"
        >
          <span>قیمت رسمی میدان</span>
          <ChevronDown
            size={14}
            className={cn("transition-transform duration-300", expanded && "rotate-180")}
          />
        </button>

        {roundedChange !== 0 ? (
          <div
            className={cn(
              "flex items-center gap-1 rounded-full border px-4 py-2 text-xs",
              tone.bg,
              tone.text,
            )}
          >
            <span>تغییرات قیمت:</span>
            <span>{roundedChange}%</span>
            <Triangle
              size={9}
              fill={tone.fill}
              className={cn(item.changePercent < 0 && "rotate-180")}
            />
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          expanded ? "mt-2 max-h-40" : "max-h-0",
        )}
      >
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs">
          <div className="mb-2 flex items-center justify-between font-semibold">
            <span>حداقل قیمت میدان:</span>
            <span className="font-bold text-newreezGreen">{formatPriceAmount(item.minPrice)}</span>
          </div>
          <div className="flex items-center justify-between font-semibold">
            <span>حداکثر قیمت میدان:</span>
            <span className="font-bold text-newreezGreen">{formatPriceAmount(item.maxPrice)}</span>
          </div>
        </div>
      </div>

      <div className="relative flex w-full items-center justify-between p-3">
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-semibold text-gray-500">تخمین میانگین قیمت میدان</span>
          <button
            ref={infoRef}
            type="button"
            onClick={() => setShowTooltip((prev) => !prev)}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            className="relative"
            aria-label="توضیح میانگین قیمت"
          >
            <Info size={12} className="cursor-help text-blue-500 hover:text-blue-600" />
            {showTooltip ? (
              <div
                ref={tooltipRef}
                className="absolute -right-5 bottom-full z-50 mb-2 w-64 rounded-lg border border-gray-200 bg-white p-3 text-right shadow-lg"
                dir="rtl"
              >
                <p className="text-xs leading-relaxed text-gray-700">
                  <span className="mb-1 block font-semibold text-blue-600">
                    میانگین قیمت میدان (هوشمند)
                  </span>
                  این قیمت با استفاده از قیمت‌های ثبت‌شده در میدان تره‌بار و تحلیل الگوریتمی
                  به‌عنوان قیمت مرجع پیشنهادی محاسبه شده است.
                </p>
              </div>
            ) : null}
          </button>
        </div>

        <span className="text-sm font-bold text-newreezGreen">
          {formatPriceAmount(item.referencePrice)}
        </span>
      </div>
    </article>
  );
};
