"use client";

import { MapPin, Search, X } from "lucide-react";

type ProductsSearchBarProps = {
  value: string;
  locationLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLocationClick: () => void;
};

export const ProductsSearchBar = ({
  value,
  locationLabel,
  onChange,
  onSubmit,
  onClear,
  onLocationClick,
}: ProductsSearchBarProps) => {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="w-full"
    >
      <div className="relative flex w-full flex-row-reverse items-center rounded-lg border border-gray-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={onLocationClick}
          className="flex w-[30%] shrink-0 cursor-pointer items-center justify-center rounded-l-lg border-l border-gray-200 px-1.5 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          <span className="flex max-w-full items-center justify-center gap-1 truncate">
            {locationLabel}
            <MapPin size={14} className="shrink-0 text-gray-500" />
          </span>
        </button>

        <span className="shrink-0 px-1 text-gray-300">|</span>

        <div className="relative min-w-0 flex-1">
          <input
            dir="rtl"
            type="search"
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
