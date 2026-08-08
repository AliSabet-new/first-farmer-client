"use client";

import { Search, X } from "lucide-react";

type BlogSearchHeaderProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

export const BlogSearchHeader = ({
  value,
  onChange,
  onSubmit,
  onClear,
  onFocus,
  onBlur,
}: BlogSearchHeaderProps) => {
  return (
    <form
      className="px-3 py-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="relative flex w-full items-center rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow focus-within:border-emerald-300 focus-within:shadow-md focus-within:ring-2 focus-within:ring-emerald-500/10">
        <input
          dir="rtl"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder="جستجوی عنوان مقاله"
          aria-label="جستجوی مجله"
          className="w-full rounded-xl bg-transparent py-2 pe-3 ps-16 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />

        <div className="absolute inset-s-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
          {value ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
              aria-label="پاک کردن جستجو"
            >
              <X size={14} />
            </button>
          ) : null}
          <button
            type="submit"
            className="rounded-full p-1.5 text-gray-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
            aria-label="جستجو"
          >
            <Search size={16} />
          </button>
        </div>
      </div>
    </form>
  );
};
