"use client";

import { X } from "lucide-react";

type FilterChip = {
  id: string;
  label: string;
  onRemove: () => void;
};

type AdsActiveFiltersProps = {
  chips: FilterChip[];
  onClearAll: () => void;
};

export const AdsActiveFilters = ({ chips, onClearAll }: AdsActiveFiltersProps) => {
  if (chips.length === 0) return null;

  return (
    <div className="flex items-center gap-2 overflow-x-auto px-3 pb-2 scrollbar-hide">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
        >
          {chip.label}
          <X size={12} />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        className="shrink-0 text-[11px] font-semibold text-red-500"
      >
        پاک کردن همه
      </button>
    </div>
  );
};
