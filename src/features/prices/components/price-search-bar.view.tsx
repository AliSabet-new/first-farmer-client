"use client";

import { MapPin, Search, X } from "lucide-react";

import { Shimmer } from "@/components/ui/shimmer";

type PriceSearchBarProps = {
  marketLabel?: string;
  canPickMarket: boolean;
  marketsLoading?: boolean;
  onMarketClick?: () => void;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
};

export const PriceSearchBar = ({
  marketLabel,
  canPickMarket,
  marketsLoading,
  onMarketClick,
  value,
  onChange,
  onSubmit,
  onClear,
}: PriceSearchBarProps) => {
  return (
    <form
      className="sticky top-[57px] z-40 border-b border-gray-100 bg-white px-4 py-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="relative flex w-full flex-row-reverse items-center rounded-lg border border-gray-200 bg-white shadow-sm">
        <button
          type="button"
          disabled={!canPickMarket || marketsLoading}
          onClick={onMarketClick}
          className="flex w-[34%] shrink-0 items-center justify-center gap-1 rounded-l-lg border-l border-gray-200 px-2 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-default disabled:opacity-70"
        >
          {marketsLoading ? (
            <Shimmer className="h-4 w-16" />
          ) : (
            <>
              <MapPin size={16} className="shrink-0 text-newreezGreen" fill="currentColor" />
              <span className="truncate font-semibold text-gray-800">
                {marketLabel ?? "انتخاب میدان"}
              </span>
            </>
          )}
        </button>

        <span className="shrink-0 px-1 text-gray-300">|</span>

        <div className="relative min-w-0 flex-1">
          <input
            dir="rtl"
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="جستجوی محصول"
            className="w-full min-w-0 rounded-full bg-white px-2.5 py-2 text-sm focus:outline-none"
          />

          <div className="absolute left-1 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {value ? (
              <button
                type="button"
                onClick={onClear}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="پاک کردن جستجو"
              >
                <X size={14} />
              </button>
            ) : null}
            <button
              type="submit"
              className="rounded-full p-1 text-gray-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
              aria-label="جستجو"
            >
              <Search size={14} />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
