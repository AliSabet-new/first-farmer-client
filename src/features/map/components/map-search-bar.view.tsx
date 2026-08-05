"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Search, X } from "lucide-react";

import type { MapMarkerItem } from "@/features/map/api/map.types";
import { formatMapPrice } from "@/features/map/map.utils";
import { cn } from "@/lib/utils";

type MapSearchBarProps = {
  items: MapMarkerItem[];
  query: string;
  onQueryChange: (value: string) => void;
  onSelect: (item: MapMarkerItem) => void;
  className?: string;
};

const normalizeSearchText = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\u064a/g, "\u06cc")
    .replace(/\u0643/g, "\u06a9");

const matchesMapItem = (item: MapMarkerItem, term: string) => {
  if (!term) return false;
  const haystack = [
    item.title,
    item.cityName,
    item.provinceName,
    item.locationLabel,
    item.address,
    item.district,
    item.processStatusLabel,
    item.weightLabel,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .replace(/\u064a/g, "\u06cc")
    .replace(/\u0643/g, "\u06a9");

  return haystack.includes(term);
};

export const MapSearchBar = ({
  items,
  query,
  onQueryChange,
  onSelect,
  className,
}: MapSearchBarProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [debounced, setDebounced] = useState(query);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  const term = normalizeSearchText(debounced);
  const results = useMemo(() => {
    if (!term) return [];
    return items.filter((item) => matchesMapItem(item, term)).slice(0, 12);
  }, [items, term]);

  const showPanel = focused && (term.length > 0 || query.trim().length > 0);
  const countLabel = items.length.toLocaleString("fa-IR");

  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      <label
        className={cn(
          "group flex items-center gap-2.5 rounded-[1.35rem] border bg-background/95 px-3.5 py-1 shadow-md backdrop-blur-md transition",
          focused
            ? "border-primary/45 shadow-primary/15 ring-2 ring-primary/15"
            : "border-border/70 hover:border-primary/30",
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
            onFocus={() => setFocused(true)}
            onBlur={() => {
              // Let result click land before closing.
              window.setTimeout(() => setFocused(false), 140);
            }}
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
            onMouseDown={(event) => event.preventDefault()}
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

      <AnimatePresence>
        {showPanel ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="absolute inset-x-0 top-[calc(100%+0.45rem)] z-30 overflow-hidden rounded-[1.35rem] border border-border/70 bg-background/98 shadow-2xl shadow-black/15 backdrop-blur-xl"
          >
            {term && results.length === 0 ? (
              <div className="px-4 py-5 text-center">
                <p className="text-[13px] font-bold text-foreground">نتیجه‌ای روی نقشه نیست</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  فقط محصولاتی که همین حالا روی نقشه هستند جستجو می‌شوند.
                </p>
              </div>
            ) : null}

            {results.length > 0 ? (
              <ul className="max-h-[min(52vh,22rem)] overflow-y-auto overscroll-contain py-1.5">
                {results.map((item) => {
                  const location =
                    item.locationLabel ||
                    [item.cityName, item.provinceName].filter(Boolean).join("، ") ||
                    item.address ||
                    null;
                  const price = formatMapPrice(item.price);

                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          onSelect(item);
                          setFocused(false);
                          inputRef.current?.blur();
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-right transition hover:bg-primary/6 active:bg-primary/10"
                      >
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
                          {item.coverImage ? (
                            <Image
                              src={item.coverImage}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center text-muted-foreground">
                              <MapPin className="size-4" />
                            </span>
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-bold text-foreground">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                            {[location, item.processStatusLabel, price].filter(Boolean).join(" · ")}
                          </span>
                        </span>

                        <MapPin className="size-3.5 shrink-0 text-primary/70" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {!term && query.trim().length === 0 && items.length > 0 ? (
              <div className="px-4 py-4 text-[11px] leading-5 text-muted-foreground">
                نام محصول، شهر یا وضعیت را بنویسید تا روی نقشه پیدا شود.
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
