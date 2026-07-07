"use client";

import { Triangle } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Link } from "@/components/link";
import { formatCurrency } from "@/lib/format-currency";

import type { MarketPriceCardProps } from "@/features/home/components/landing-market-prices/components/market-price-card/types";

const ROTATE_LABELS = ["max", "min", "hub"] as const;

export const MarketPriceCard = ({
  item,
  isActive = false,
}: MarketPriceCardProps) => {
  const [isPositive, setIsPositive] = useState(false);
  const [changePercentText, setChangePercentText] = useState("");
  const [rotateIndex, setRotateIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const [today, yesterday] = item.priceHistory;

    if (!today || !yesterday || yesterday.maxPrice === 0) {
      setChangePercentText("");
      return;
    }

    const changePercent =
      ((today.maxPrice - yesterday.maxPrice) / yesterday.maxPrice) * 100;
    setIsPositive(changePercent >= 0);
    setChangePercentText(`${changePercent.toFixed(2)}%`);
  }, [item.priceHistory]);

  useEffect(() => {
    if (!isActive) {
      setRotateIndex(0);
      setIsFading(false);
      return;
    }

    const interval = setInterval(() => {
      setIsFading(true);

      setTimeout(() => {
        setRotateIndex((prev) => (prev + 1) % ROTATE_LABELS.length);
        setIsFading(false);
      }, 300);
    }, 3000);

    return () => clearInterval(interval);
  }, [isActive]);

  const rotateLabel =
    ROTATE_LABELS[rotateIndex] === "max"
      ? `حداکثر قیمت: ${formatCurrency(item.maxPrice)} تومان`
      : ROTATE_LABELS[rotateIndex] === "min"
        ? `حداقل قیمت: ${formatCurrency(item.minPrice)} تومان`
        : item.hubName === "صادراتی"
          ? " ممتاز - صادراتی ( تهران )"
          : ` میدان مرکزی ${item.hubName}`;

  return (
    <div className="group relative w-full cursor-pointer rounded-xl border border-gray-200/70 bg-white px-2.5 py-3 shadow-sm ring-1 ring-gray-100 transition-all duration-300 hover:shadow-md hover:ring-gray-200">
      <Link href="/prices">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {item.iconUrl ? (
              <Image
                src={item.iconUrl}
                alt={item.name}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover ring-gray-200"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {item.name.slice(0, 1)}
              </div>
            )}
            <h3 className="text-[13px] font-semibold text-gray-900">
              {item.name}
            </h3>
          </div>

          {changePercentText && (
            <div
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                isPositive
                  ? "bg-green-50 text-green-600 group-hover:bg-green-100"
                  : "bg-red-50 text-red-600 group-hover:bg-red-100"
              }`}
            >
              <span className="flex items-center gap-x-1.5 font-bold">
                {changePercentText.replace("-", "")}
                {changePercentText !== "0.00%" &&
                  (isPositive ? (
                    <Triangle size={9} fill="#16a34a" />
                  ) : (
                    <Triangle size={9} fill="#dc2626" className="rotate-180" />
                  ))}
              </span>
            </div>
          )}
        </div>

        <div className="mt-1 flex w-full items-center">
          <p className="inline-block min-w-36 rounded-xl bg-[#2db453] px-2.5 py-1 text-xs text-white">
            <span
              className={`inline-block whitespace-nowrap font-semibold transition-opacity duration-300 ${
                isFading ? "opacity-0" : "opacity-100"
              }`}
            >
              {rotateLabel}
            </span>
          </p>
          <div className="my-4 mt-2 h-px flex-1 bg-gray-200" />
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-700">
              تخمین میانگین قیمت میدان
            </span>
            <span className="mt-1 flex items-center gap-1 text-[15px] font-semibold tracking-tight text-newreezGreen">
              {formatCurrency(item.referencePrice)}
              <span className="text-xs text-gray-500">تومان</span>
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
};
