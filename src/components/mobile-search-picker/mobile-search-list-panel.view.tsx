"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, Search, X } from "lucide-react";

import { Shimmer } from "@/components/ui/shimmer";
import { MobileSearchListShimmer } from "@/components/mobile-search-picker/mobile-search-list-shimmer.view";
import { cn } from "@/lib/utils";

import type { MobileSearchListPanelProps } from "@/components/mobile-search-picker/types";

export const MobileSearchListPanel = ({
  title,
  onBack,
  options,
  selectedId,
  onSelect,
  searchPlaceholder = "جستجو...",
  emptyText = "نتیجه‌ای یافت نشد",
  isLoading = false,
  loadingText = "در حال بارگذاری...",
}: MobileSearchListPanelProps) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;

    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [options, query]);

  const showResultCount = query.trim().length > 0 && !isLoading;

  return (
    <div className="flex min-h-0 flex-1 flex-col" dir="rtl">
      <div className="flex shrink-0 items-center gap-2 border-b border-gray-100 px-3 pb-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-600 transition-colors active:bg-gray-100"
          aria-label="بازگشت"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <h3 className="min-w-0 flex-1 truncate text-base font-bold text-gray-900">{title}</h3>
      </div>

      <div className="shrink-0 px-3 pb-2 pt-3">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            enterKeyHint="search"
            autoComplete="off"
            className="h-12 w-full rounded-2xl border border-gray-200 bg-gray-50 pr-10 pl-10 text-sm text-gray-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute left-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition active:bg-gray-100"
              aria-label="پاک کردن جستجو"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {showResultCount ? (
          <p className="mt-2 px-1 text-xs text-gray-500">
            {filteredOptions.length.toLocaleString("fa-IR")} نتیجه
          </p>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
        {isLoading ? (
          <>
            <span className="sr-only">{loadingText}</span>
            <MobileSearchListShimmer />
          </>
        ) : filteredOptions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-700">{emptyText}</p>
            {query.trim() ? (
              <p className="mt-1 text-xs text-gray-500">عبارت دیگری امتحان کنید</p>
            ) : null}
          </div>
        ) : (
          <ul className="space-y-1">
            {filteredOptions.map((option) => {
              const isSelected = String(option.id) === String(selectedId);

              return (
                <li key={String(option.id)}>
                  <button
                    type="button"
                    onClick={() => onSelect(option)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-right transition active:scale-[0.99]",
                      isSelected
                        ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200"
                        : "text-gray-800 active:bg-gray-50",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{option.label}</span>
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition",
                        isSelected
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-gray-200 bg-white text-transparent",
                      )}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
