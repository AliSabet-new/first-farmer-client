"use client";

import { useRef } from "react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";

type MapSearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  className?: string;
};

export const MapSearchBar = ({
  query,
  onQueryChange,
  className,
}: MapSearchBarProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      <label
        className={cn(
          "group flex items-center gap-2.5 rounded-[1.35rem] border border-border/70 bg-background/95 px-3.5 py-1 shadow-md backdrop-blur-md transition hover:border-primary/30 focus-within:border-primary/45 focus-within:shadow-primary/15 focus-within:ring-2 focus-within:ring-primary/15",
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Search className="size-4" strokeWidth={2.25} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="sr-only">جستجو روی نقشه</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="جستجو در محصولات نقشه…"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full bg-transparent text-sm font-semibold text-foreground outline-none placeholder:font-medium placeholder:text-muted-foreground/70"
          />
        </span>

        {query.trim() ? (
          <button
            type="button"
            onClick={() => {
              onQueryChange("");
              inputRef.current?.focus();
            }}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="پاک کردن جستجو"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </label>
    </div>
  );
};
