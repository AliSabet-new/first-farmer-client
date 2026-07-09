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
    <div className="flex shrink-0 items-center gap-1.5 px-2">
      {search ? (
        <div className="flex items-center gap-1 whitespace-nowrap rounded-full bg-red-500 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-sm">
          <span>{search}</span>
          <button
            type="button"
            onClick={onClearSearch}
            className="rounded-full p-0.5 transition-colors hover:bg-red-600"
            aria-label="حذف جستجو"
          >
            <X size={12} />
          </button>
        </div>
      ) : null}

      {tagName ? (
        <div className="flex items-center gap-1 whitespace-nowrap rounded-full bg-red-500 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-sm">
          <span>{tagName}</span>
          <button
            type="button"
            onClick={onClearTag}
            className="rounded-full p-0.5 transition-colors hover:bg-red-600"
            aria-label="حذف برچسب"
          >
            <X size={12} />
          </button>
        </div>
      ) : null}
    </div>
  );
};
