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
      className="bg-white px-3 py-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="relative flex min-h-11 w-full flex-row-reverse items-center rounded-md border border-gray-200 bg-white">
        <button
          type="button"
          disabled={!canPickMarket || marketsLoading}
          onClick={onMarketClick}
          className="flex w-[32%] shrink-0 items-center justify-center gap-0.5 rounded-s-md border-s border-gray-200 px-1.5 py-2.5 text-[11px] font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-default disabled:opacity-70"
        >
          {marketsLoading ? (
            <Shimmer className="h-3.5 w-14" />
          ) : (
            <>
              <MapPin size={13} className="shrink-0 text-newreezGreen" fill="currentColor" />
              <span className="truncate font-semibold text-gray-800">
                {marketLabel ?? "انتخاب میدان"}
              </span>
            </>
          )}
        </button>

        <span className="shrink-0 text-gray-300">|</span>

        <div className="relative min-w-0 flex-1">
          <input
            dir="rtl"
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="جستجوی محصول"
            className="w-full min-w-0 bg-transparent px-2 py-2.5 text-xs focus:outline-none sm:text-sm"
          />

          <div className="absolute left-0.5 top-1/2 flex -translate-y-1/2 items-center">
            {value ? (
              <button
                type="button"
                onClick={onClear}
                className="rounded-full p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="پاک کردن جستجو"
              >
                <X size={13} />
              </button>
            ) : null}
            <button
              type="submit"
              className="rounded-full p-0.5 text-gray-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
              aria-label="جستجو"
            >
              <Search size={13} />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
