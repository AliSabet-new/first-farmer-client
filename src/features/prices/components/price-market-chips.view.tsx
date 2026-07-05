"use client";

import { cn } from "@/lib/utils";
import { Shimmer } from "@/components/ui/shimmer";

import type { MarketPriceHub } from "@/features/prices/api/market-price.types";

type PriceMarketChipsProps = {
  hubs: MarketPriceHub[];
  selectedHubId: number | null;
  onSelect: (hubId: number) => void;
  loading?: boolean;
};

export const PriceMarketChips = ({
  hubs,
  selectedHubId,
  onSelect,
  loading,
}: PriceMarketChipsProps) => {
  if (loading) {
    return (
      <div className="flex gap-1.5 overflow-x-auto px-4 py-2 scrollbar-hide" dir="rtl">
        {[1, 2, 3].map((item) => (
          <Shimmer key={item} className="h-7 w-20 shrink-0 rounded-full" />
        ))}
      </div>
    );
  }

  if (hubs.length <= 1) return null;

  return (
    <div className="flex gap-1.5 overflow-x-auto border-b border-gray-100 px-4 py-2 scrollbar-hide" dir="rtl">
      {hubs.map((hub) => {
        const isSelected = selectedHubId === hub.id;

        return (
          <button
            key={hub.id}
            type="button"
            onClick={() => onSelect(hub.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
              isSelected
                ? "border-emerald-200 bg-emerald-50 font-medium text-emerald-800"
                : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100",
            )}
          >
            {hub.name}
          </button>
        );
      })}
    </div>
  );
};
