"use client";

import { X } from "lucide-react";

type BlogActiveFiltersProps = {
  search?: string;
  tagName?: string | null;
  onClearSearch: () => void;
  onClearTag: () => void;
};

export const BlogActiveFilters = ({
  search,
  tagName,
  onClearSearch,
  onClearTag,
}: BlogActiveFiltersProps) => {
  if (!search && !tagName) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5" dir="rtl">
      {search ? (
        <button
          type="button"
          onClick={onClearSearch}
          className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-medium text-white shadow-sm transition hover:bg-rose-600"
          aria-label="حذف جستجو"
        >
          <span className="max-w-[9rem] truncate">«{search}»</span>
          <X size={11} strokeWidth={2.5} />
        </button>
      ) : null}

      {tagName ? (
        <button
          type="button"
          onClick={onClearTag}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-medium text-white shadow-sm transition hover:bg-emerald-700"
          aria-label="حذف برچسب"
        >
          <span>{tagName}</span>
          <X size={11} strokeWidth={2.5} />
        </button>
      ) : null}
    </div>
  );
};
