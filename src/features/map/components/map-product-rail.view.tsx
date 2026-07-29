"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronUp, MapPin } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";
import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";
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
  const [prevCollapseSignal, setPrevCollapseSignal] = useState(collapseSignal);

  if (collapseSignal !== prevCollapseSignal) {
    setPrevCollapseSignal(collapseSignal);
    if (collapseSignal > 0) setExpanded(false);
  }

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
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_16px_50px_rgba(0,0,0,0.12)]">
          {/* Peek / header line */}
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="relative flex w-full items-center gap-3 px-3.5 pb-2.5 pt-3.5 text-right"
            aria-expanded={expanded}
          >
            <span className="absolute left-1/2 top-1.5 h-1 w-9 -translate-x-1/2 rounded-full bg-gray-200" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-primary">کاوش سریع</p>
              <p className="truncate text-sm font-bold text-gray-800">
                {expanded ? "محصولات نزدیک روی نقشه" : `${countLabel} محصول روی نقشه`}
              </p>
            </div>
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500">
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
                          "group relative w-[196px] shrink-0 overflow-hidden rounded-xl border text-right shadow-sm transition duration-300",
                          active
                            ? "border-primary ring-2 ring-primary/20"
                            : "border-gray-200 hover:border-primary/40",
                        )}
                      >
                        <div className="relative h-[118px] w-full overflow-hidden">
                          <Image
                            src={resolveMapMarkerCoverUrl(item.coverImage, item.kind)}
                            alt={title}
                            fill
                            className="object-cover transition duration-500 group-hover:scale-105"
                            sizes="196px"
                            unoptimized
                          />
                      

                       
                        </div>

                        <div className={cn(
                          "flex flex-col gap-1.5 px-3 py-2.5 transition duration-300",
                          active ? "bg-primary/5" : "bg-white",
                        )}>
                          <p className="line-clamp-2 text-[13px] font-bold leading-5 text-gray-900">
                            {title}
                          </p>
                          {location && (
                            <p className="flex max-w-full items-center gap-1 text-[11px] text-gray-500">
                              <MapPin className="size-3 shrink-0 text-primary" />
                              <span className="truncate">{location}</span>
                            </p>
                          )}
                          <div className="pt-0.5">
                            {price ? (
                              <span className={cn(
                                "inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold text-primary",
                                active ? "bg-primary/15" : "bg-primary/10",
                              )}>
                                {price}
                              </span>
                            ) : (
                              <span className="inline-block rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-400">
                                توافقی
                              </span>
                            )}
                          </div>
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
