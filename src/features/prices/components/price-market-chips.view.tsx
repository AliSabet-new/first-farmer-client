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
      <div className="flex gap-1 overflow-x-auto bg-white px-3 pb-1.5 pt-0.5 scrollbar-hide" dir="rtl">
        {[1, 2, 3].map((item) => (
          <Shimmer key={item} className="h-6 w-16 shrink-0 rounded-full" />
        ))}
      </div>
    );
  }

  if (hubs.length <= 1) return null;

  return (
    <div className="flex gap-1 overflow-x-auto bg-white px-3 pb-1.5 pt-0.5 scrollbar-hide" dir="rtl">
      {hubs.map((hub) => {
        const isSelected = selectedHubId === hub.id;

        return (
          <button
            key={hub.id}
            type="button"
            onClick={() => onSelect(hub.id)}
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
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
