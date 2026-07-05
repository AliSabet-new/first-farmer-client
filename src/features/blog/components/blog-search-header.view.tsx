"use client";

import { Search, X } from "lucide-react";

type BlogSearchHeaderProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
};

export const BlogSearchHeader = ({ value, onChange, onSubmit, onClear }: BlogSearchHeaderProps) => {
  return (
    <form
      className="px-4 pt-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="relative flex w-full flex-row-reverse items-center rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="relative min-w-0 flex-1">
          <input
            dir="rtl"
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="جستجوی مقالات"
            className="w-full rounded-full bg-white px-3 py-2.5 text-sm focus:outline-none"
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
              className="rounded-full p-1.5 text-gray-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
              aria-label="جستجو"
            >
              <Search size={16} />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
