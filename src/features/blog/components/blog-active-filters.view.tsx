"use client";

import { X } from "lucide-react";

type BlogActiveFiltersProps = {
  search?: string;
  categoryName?: string | null;
  onClearSearch: () => void;
  onClearCategory: () => void;
};

export const BlogActiveFilters = ({
  search,
  categoryName,
  onClearSearch,
  onClearCategory,
}: BlogActiveFiltersProps) => {
  if (!search && !categoryName) return null;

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

      {categoryName ? (
        <div className="flex items-center gap-1 whitespace-nowrap rounded-full bg-red-500 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-sm">
          <span>{categoryName}</span>
          <button
            type="button"
            onClick={onClearCategory}
            className="rounded-full p-0.5 transition-colors hover:bg-red-600"
            aria-label="حذف دسته"
          >
            <X size={12} />
          </button>
        </div>
      ) : null}
    </div>
  );
};
