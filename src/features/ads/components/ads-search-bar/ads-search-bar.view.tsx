"use client";

import { MapPinned, Search, X } from "lucide-react";

type AdsSearchBarProps = {
  value: string;
  locationLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLocationClick: () => void;
};

export const AdsSearchBar = ({
  value,
  locationLabel,
  onChange,
  onSubmit,
  onClear,
  onLocationClick,
}: AdsSearchBarProps) => {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex w-full items-center gap-2"
    >
      <div className="relative min-w-0 flex-1">
        <input
          dir="rtl"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="جستجو در آگهی‌ها..."
          className="w-full rounded-lg border-none bg-gray-100 py-2.5 pr-10 pl-9 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        />
        <Search
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition hover:bg-gray-200 hover:text-gray-600"
            aria-label="پاک کردن جستجو"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onLocationClick}
        className="flex shrink-0 items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-2.5 text-xs font-medium text-gray-600 transition hover:bg-gray-200"
      >
        <MapPinned size={16} className="shrink-0 text-emerald-600" />
        <span className="max-w-20 truncate whitespace-nowrap">{locationLabel}</span>
      </button>
    </form>
  );
};
