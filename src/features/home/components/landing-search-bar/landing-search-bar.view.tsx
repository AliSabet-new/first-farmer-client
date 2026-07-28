"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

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
  const { data: counts } = useLandingCounts();

  const tickerItems = useMemo(
    () => buildLandingCountTickerItems(counts),
    [counts],
  );
  const showTicker = tickerItems.length > 0;

  const openSearch = () => {
    router.push("/search");
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        <label className="sr-only" htmlFor="landing-search-input">
          جستجو
        </label>

        <div
          className={cn(
            "relative flex items-center rounded-full border bg-white/90 backdrop-blur-md transition duration-200",
            "border-primary/10 shadow-[0_14px_36px_-20px_rgba(0,100,50,0.55)]",
            "hover:border-primary/20",
          )}
        >
          <LandingSearchTicker
            items={tickerItems}
            visible={showTicker}
            compact={compact}
          />

          <input
            id="landing-search-input"
            dir="rtl"
            type="text"
            readOnly
            value=""
            onFocus={(event) => {
              event.currentTarget.blur();
              openSearch();
            }}
            onClick={openSearch}
            placeholder={showTicker ? "" : "دنبال چه چیزی هستی؟"}
            className={cn(
              "w-full cursor-pointer rounded-full bg-transparent text-[13px] font-medium text-foreground",
              "placeholder:text-muted-foreground/65 focus:outline-none",
              compact ? "py-2.5 pe-11 ps-3.5" : "py-3.5 pe-12 ps-4",
            )}
            enterKeyHint="search"
            autoComplete="off"
            inputMode="none"
          />

          <div className="absolute end-1.5 z-10 flex items-center gap-1">
            <button
              type="button"
              onClick={openSearch}
              className={cn(
                "flex items-center justify-center rounded-full transition duration-200 active:scale-95",
                compact ? "size-8" : "size-9",
                "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary",
              )}
              aria-label="جستجو"
            >
              <Search size={compact ? 15 : 16} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
