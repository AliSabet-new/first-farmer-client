"use client";

import { Search, X } from "lucide-react";

type ArticleSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

export const ArticleSearchBar = ({
  value,
  onChange,
  onSubmit,
  onClear,
  onFocus,
  onBlur,
}: ArticleSearchBarProps) => {
  return (
    <form
      className="sticky top-[57px] z-40 border-b border-gray-100 bg-white px-4 py-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="relative flex w-full flex-row-reverse items-center rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="relative min-w-0 flex-1">
          <input
            dir="rtl"
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            placeholder="جستجوی خبر"
            className="w-full min-w-0 rounded-full bg-white px-2.5 py-2 text-sm focus:outline-none"
          />

          <div className="absolute left-1 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {value ? (
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={onClear}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="پاک کردن جستجو"
              >
                <X size={14} />
              </button>
            ) : null}
            <button
              type="submit"
              onMouseDown={(event) => event.preventDefault()}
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
