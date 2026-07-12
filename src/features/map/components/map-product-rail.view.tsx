"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronUp, MapPin } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";
import type { MapMarkerItem } from "@/features/map/api/map.types";
import { formatMapPrice } from "@/features/map/map.utils";

type MapProductRailProps = {
  items: MapMarkerItem[];
  selectedId: number | null;
  onSelect: (item: MapMarkerItem) => void;
  hidden?: boolean;
  /** Bumps when the user pans/zooms the map — collapses the rail. */
  collapseSignal?: number;
};

export const MapProductRail = ({
  items,
  selectedId,
  onSelect,
  hidden = false,
  collapseSignal = 0,
}: MapProductRailProps) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (collapseSignal > 0) setExpanded(false);
  }, [collapseSignal]);

  if (hidden || items.length === 0) return null;

  const countLabel = items.length.toLocaleString("fa-IR");

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.15 }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-3xl px-3">
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a1a12]/92 shadow-[0_16px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
          {/* Peek / header line */}
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="relative flex w-full items-center gap-3 px-3.5 pb-2.5 pt-3.5 text-right"
            aria-expanded={expanded}
          >
            <span className="absolute left-1/2 top-1.5 h-1 w-9 -translate-x-1/2 rounded-full bg-white/25" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-secondary/90">کاوش سریع</p>
              <p className="truncate text-sm font-bold text-white">
                {expanded ? "محصولات نزدیک روی نقشه" : `${countLabel} محصول روی نقشه`}
              </p>
            </div>

            <Link
              href="/products?onMap=true"
              onClick={(event) => event.stopPropagation()}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-primary/40 bg-primary px-2.5 py-1.5 text-[11px] font-black text-primary-foreground"
            >
              همه
              <ChevronLeft className="size-3.5" />
            </Link>

            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-white/80">
              {expanded ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {expanded ? (
              <motion.div
                key="rail-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="overflow-hidden"
              >
                <div
                  className="flex gap-2.5 overflow-x-auto px-3 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  onTouchStart={() => setExpanded(true)}
                >
                  {items.slice(0, 24).map((item, index) => {
                    const active = selectedId === item.id;
                    const price = formatMapPrice(item.price);
                    const location =
                      item.locationLabel ||
                      [item.cityName, item.provinceName].filter(Boolean).join("، ") ||
                      "ایران";
                    const title = item.title.replace(/^\[seed-landing\]\s*/, "");

                    return (
                      <motion.button
                        key={`${item.kind}-${item.id}`}
                        type="button"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.03 + index * 0.02 }}
                        onClick={() => onSelect(item)}
                        className={cn(
                          "group relative w-[196px] shrink-0 overflow-hidden rounded-xl border text-right shadow-lg transition duration-300",
                          active
                            ? "border-primary/70 bg-[#10261a]/95 ring-1 ring-primary/40"
                            : "border-white/12 bg-[#0b1f14]/88 hover:border-primary/40 hover:bg-[#10261a]/90",
                        )}
                      >
                        <div className="relative h-[118px] w-full overflow-hidden">
                          {item.coverImage ? (
                            <Image
                              src={item.coverImage}
                              alt={title}
                              fill
                              className="object-cover transition duration-500 group-hover:scale-105"
                              sizes="196px"
                              unoptimized
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary to-primary/70 text-primary-foreground/70">
                              <MapPin className="size-8" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#07140e] via-[#07140e]/25 to-transparent" />

                          {price ? (
                            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-secondary px-2.5 py-1 text-[10px] font-black text-secondary-foreground shadow-md">
                              {price}
                            </span>
                          ) : (
                            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-white/90 px-2.5 py-1 text-[10px] font-bold text-slate-700">
                              توافقی
                            </span>
                          )}
                        </div>

                        <div className="space-y-1.5 px-3.5 py-3">
                          <p className="line-clamp-2 min-h-[2.4rem] text-[13px] font-bold leading-5 text-white">
                            {title}
                          </p>
                          <p className="inline-flex max-w-full items-center gap-1 text-[11px] text-white/55">
                            <MapPin className="size-3 shrink-0 text-primary" />
                            <span className="truncate">{location}</span>
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
