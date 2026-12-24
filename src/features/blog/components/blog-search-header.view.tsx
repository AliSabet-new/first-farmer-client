"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

type BlogSearchHeaderProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  autoFocus?: boolean;
  placeholder?: string;
};

export const BlogSearchHeader = ({
  value,
  onChange,
  onSubmit,
  onClear,
  autoFocus = false,
  placeholder = "جستجوی خبر یا پادکست",
}: BlogSearchHeaderProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!autoFocus) return;
    inputRef.current?.focus();
  }, [autoFocus]);

  return (
    <form
      className="px-4 pb-3 pt-1"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="relative flex h-10 items-center rounded-full border border-primary bg-muted">
        <Search
          size={16}
          className="pointer-events-none absolute inset-s-3.5 text-primary"
          aria-hidden
        />
        <input
          ref={inputRef}
          dir="rtl"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label="جستجوی مجله"
          className="h-full w-full rounded-full bg-transparent pe-10 ps-10 text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />

        {value ? (
          <button
            type="button"
            onClick={onClear}
            className="absolute inset-e-2.5 flex size-6 items-center justify-center rounded-full bg-border text-muted-foreground"
            aria-label="پاک کردن جستجو"
          >
            <X size={13} />
          </button>
        ) : null}
      </div>
    </form>
  );
};
