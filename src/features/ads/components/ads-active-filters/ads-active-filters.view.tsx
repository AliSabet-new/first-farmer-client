"use client";

import { X, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

type FilterChip = {
  id: string;
  label: string;
  onRemove: () => void;
};

type AdsActiveFiltersProps = {
  chips: FilterChip[];
  onClearAll: () => void;
};

const quickSaleActiveClass =
  "border-rose-300/50 bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-sm ring-1 ring-white/20";

export const AdsActiveFilters = ({ chips, onClearAll }: AdsActiveFiltersProps) => {
  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-2 border-t border-gray-200/80 bg-white px-3 py-2">
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
        فیلتر
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scrollbar-none">
        {chips.map((chip) =>
          chip.id === "quick" ? (
            <div
              key={chip.id}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-2.5 pr-1 text-xs font-medium",
                quickSaleActiveClass,
              )}
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
              </span>
              <Zap size={13} className="shrink-0 fill-white text-white" />
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 active:scale-95"
                aria-label={`حذف ${chip.label}`}
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>
          ) : (
            <div
              key={chip.id}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-white py-1 pl-2.5 pr-1 text-xs font-medium text-gray-700 shadow-sm"
            >
              <span className="max-w-[130px] truncate">{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700 active:scale-95"
                aria-label={`حذف ${chip.label}`}
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>
          ),
        )}
      </div>
      {chips.length >= 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="shrink-0 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          پاک کردن همه
        </button>
      )}
    </div>
  );
};
