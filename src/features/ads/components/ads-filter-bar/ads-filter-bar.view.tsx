"use client";

import { useEffect, useRef } from "react";
import { SlidersHorizontal, X, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

import type { CategoryOption } from "@/features/ads/api/classified-feed.types";

type AdsFilterBarProps = {
  categories: CategoryOption[];
  selectedCategoryId: number | null;
  onCategorySelect: (categoryId: number | null) => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  quickSaleActive: boolean;
  onQuickSaleToggle: () => void;
  showQuickSale: boolean;
  /** Soften idle pill when special-sales strip is present (avalkeshavarz-4). */
  quickSaleMuted?: boolean;
};

const quickSaleActiveClass =
  "border-rose-300/50 bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-sm ring-1 ring-white/20";

const quickSaleIdleMutedClass =
  "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100";

const quickSaleIdleHighlightClass =
  "border-amber-200/80 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 text-amber-900 hover:border-amber-300";

export const AdsFilterBar = ({
  categories,
  selectedCategoryId,
  onCategorySelect,
  onOpenFilters,
  activeFilterCount,
  quickSaleActive,
  onQuickSaleToggle,
  showQuickSale,
  quickSaleMuted = false,
}: AdsFilterBarProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Allow the hidden-scrollbar chips row to be scrolled with a vertical mouse
  // wheel on desktop (touch devices already scroll it natively).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      if (el.scrollWidth <= el.clientWidth) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <div className="flex items-center gap-2 px-3 py-2">
      <button
        type="button"
        onClick={onOpenFilters}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors hover:border-emerald-300 hover:bg-emerald-50"
        aria-label="فیلترهای بیشتر"
      >
        <SlidersHorizontal size={16} />
        {activeFilterCount > 0 && (
          <span className="absolute -left-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-0.5 text-[9px] font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      <div
        ref={scrollRef}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none"
      >
        {showQuickSale && (
          <button
            type="button"
            onClick={onQuickSaleToggle}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1.5 pl-3 text-xs font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98]",
              quickSaleActive ? "pr-1.5" : "pr-3",
              quickSaleActive
                ? quickSaleActiveClass
                : quickSaleMuted
                  ? quickSaleIdleMutedClass
                  : quickSaleIdleHighlightClass,
            )}
            aria-label={quickSaleActive ? "غیرفعال کردن فوری" : "فیلتر فوری"}
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
              <span
                className={cn(
                  "absolute inline-flex h-full w-full animate-ping rounded-full opacity-40",
                  quickSaleActive ? "bg-white" : "bg-rose-500",
                )}
              />
              <span
                className={cn(
                  "relative inline-flex h-2 w-2 rounded-full",
                  quickSaleActive
                    ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                    : "bg-rose-500 ring-2 ring-rose-200/90 shadow-sm",
                )}
              />
            </span>
            <Zap
              size={14}
              className={cn(
                "shrink-0",
                quickSaleActive
                  ? "fill-white text-white"
                  : quickSaleMuted
                    ? "text-gray-500"
                    : "fill-amber-500 text-amber-600",
              )}
            />
            <span>فوری</span>
            {quickSaleActive && (
              <span className="mr-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white">
                <X size={13} strokeWidth={2.5} />
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => onCategorySelect(null)}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition-all ${
            selectedCategoryId == null
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
          }`}
        >
          همه
        </button>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategorySelect(isSelected ? null : category.id)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition-all ${
                isSelected
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
              }`}
            >
              {isSelected && <X size={10} strokeWidth={3} />}
              {category.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
