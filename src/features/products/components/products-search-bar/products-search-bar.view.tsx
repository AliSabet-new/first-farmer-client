"use client";

import { MapPin, Plus, Search, X } from "lucide-react";

import { Link } from "@/components/link";

type ProductsSearchBarProps = {
  value: string;
  locationLabel?: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLocationClick?: () => void;
  placeholder?: string;
  /** Create listing CTA shown on the physical left of the bar. */
  createHref?: string;
  createLabel?: string;
  /** When false, hide the location segment (ads uses the filter bar instead). */
  showLocation?: boolean;
};

export const ProductsSearchBar = ({
  value,
  locationLabel = "",
  onChange,
  onSubmit,
  onClear,
  onLocationClick,
  placeholder = "جستجوی محصول",
  createHref,
  createLabel = "ثبت",
  showLocation = true,
}: ProductsSearchBarProps) => {
  return (
    <div className="flex w-full items-center gap-2" dir="rtl">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="min-w-0 flex-1"
      >
        <div className="relative flex w-full flex-row-reverse items-center rounded-lg border border-gray-200 bg-white shadow-sm">
          {showLocation ? (
            <>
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
            </>
          ) : null}

          <div className="relative min-w-0 flex-1">
            <input
              dir="rtl"
              type="text"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder={placeholder}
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

      {createHref ? (
        <Link
          href={createHref}
          className="inline-flex h-[38px] shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.98]"
          aria-label={createLabel}
        >
          <Plus size={14} strokeWidth={2.5} className="shrink-0" />
          <span>{createLabel}</span>
        </Link>
      ) : null}
    </div>
  );
};
