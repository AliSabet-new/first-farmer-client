"use client";

import { ChevronRight, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";

type BlogMagazineHeaderProps = {
  title?: string;
  searchOpen?: boolean;
  onToggleSearch?: () => void;
  onBack?: () => void;
};

export const BlogMagazineHeader = ({
  title = "مجله اول کشاورز",
  searchOpen = false,
  onToggleSearch,
  onBack,
}: BlogMagazineHeaderProps) => {
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-1">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
        ) : null}
        <h1 className="truncate font-[kalameh] text-[18px] font-bold leading-tight text-foreground">
          {title}
        </h1>
      </div>

      {onToggleSearch ? (
        <button
          type="button"
          onClick={onToggleSearch}
          aria-label={searchOpen ? "بستن جستجو" : "جستجو در مجله"}
          aria-expanded={searchOpen}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
            searchOpen
              ? "bg-secondary text-secondary-foreground"
              : "bg-muted text-muted-foreground",
          )}
        >
          {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
        </button>
      ) : null}
    </div>
  );
};
