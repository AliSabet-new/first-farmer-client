"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, X } from "lucide-react";

import { serializeSearchPage } from "@/features/search/search.params";
import {
  buildLandingCountTickerItems,
  useLandingCounts,
} from "@/features/home/components/landing-search-bar/api/use-landing-counts.api";
import { LandingSearchTicker } from "@/features/home/components/landing-search-bar/components/landing-search-ticker.view";
import { cn } from "@/lib/utils";

type LandingSearchBarProps = {
  className?: string;
  compact?: boolean;
};

export const LandingSearchBar = ({
  className,
  compact = false,
}: LandingSearchBarProps) => {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const { data: counts } = useLandingCounts();

  const tickerItems = useMemo(() => buildLandingCountTickerItems(counts), [counts]);
  const showTicker = !value && !isFocused && tickerItems.length > 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const q = value.trim();
    if (!q) {
      router.push("/search");
      return;
    }

    router.push(serializeSearchPage("/search", { q }));
  };

  return (
    <div className={cn("w-full", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <label className="sr-only" htmlFor="landing-search-input">
          جستجو
        </label>

        <div
          className={cn(
            "relative flex items-center rounded-full border bg-white/90 backdrop-blur-md transition duration-300",
            "border-primary/10 shadow-[0_14px_36px_-20px_rgba(0,100,50,0.55)]",
            isFocused
              ? "border-primary/35 shadow-[0_18px_40px_-18px_rgba(0,140,69,0.7)] ring-4 ring-primary/10"
              : "hover:border-primary/20",
          )}
        >
          <span
            className={cn(
              "pointer-events-none absolute start-2.5 z-10 flex items-center justify-center rounded-full transition duration-300",
              compact ? "size-7" : "size-8 start-3",
              isFocused
                ? "bg-primary text-primary-foreground"
                : "bg-primary/10 text-primary",
            )}
            aria-hidden
          >
            <Search size={compact ? 14 : 15} strokeWidth={2.4} />
          </span>

          <LandingSearchTicker
            items={tickerItems}
            visible={showTicker}
            compact={compact}
          />

          <input
            id="landing-search-input"
            dir="rtl"
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={showTicker ? "" : "چی می‌خوای پیدا کنی؟"}
            className={cn(
              "w-full rounded-full bg-transparent text-[13px] font-medium text-foreground",
              "placeholder:text-muted-foreground/70 focus:outline-none",
              compact ? "py-2.5 ps-11" : "py-3.5 ps-[3.25rem]",
              value ? "pe-20" : compact ? "pe-11" : "pe-12",
            )}
            enterKeyHint="search"
            autoComplete="off"
          />

          <div className="absolute end-1.5 z-10 flex items-center gap-1">
            {value ? (
              <button
                type="button"
                onClick={() => setValue("")}
                className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="پاک کردن"
              >
                <X size={15} />
              </button>
            ) : null}

            <button
              type="submit"
              className={cn(
                "flex items-center justify-center rounded-full transition duration-200 active:scale-95",
                compact ? "size-8" : "size-9",
                value.trim()
                  ? "bg-primary text-primary-foreground shadow-[0_8px_16px_-8px_rgba(0,140,69,0.95)]"
                  : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary",
              )}
              aria-label="برو به جستجو"
            >
              <ArrowLeft size={compact ? 15 : 16} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
