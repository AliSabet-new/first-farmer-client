"use client";

import { Check } from "lucide-react";
import { Drawer } from "vaul";

import { cn } from "@/lib/utils";

import type { MarketPriceHub } from "@/features/prices/api/market-price.types";

type PriceMarketSheetProps = {
  hubs: MarketPriceHub[];
  selectedHubId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (hubId: number) => void;
};

export const PriceMarketSheet = ({
  hubs,
  selectedHubId,
  open,
  onOpenChange,
  onSelect,
}: PriceMarketSheetProps) => {
  if (hubs.length <= 1) return null;

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[85vh] max-w-md flex-col rounded-t-2xl bg-white outline-none">
          <div className="p-4">
            <Drawer.Title className="text-center text-sm font-semibold text-gray-800">
              انتخاب لیست قیمت
            </Drawer.Title>

            <ul className="mt-3 max-h-[50vh] overflow-y-auto scrollbar-none" dir="rtl">
              {hubs.map((hub) => {
                const isSelected = selectedHubId === hub.id;

                return (
                  <li key={hub.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(hub.id);
                        onOpenChange(false);
                      }}
                      className={cn(
                        "mb-1.5 flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-right text-sm transition-colors",
                        isSelected
                          ? "bg-emerald-50 font-medium text-emerald-900 ring-1 ring-emerald-200"
                          : "text-gray-700 hover:bg-gray-50",
                      )}
                    >
                      <span>{hub.name}</span>
                      {isSelected ? <Check size={16} className="shrink-0 text-emerald-600" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mt-2 w-full rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              بستن
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
