"use client";

import { Fragment, useState, type ReactNode } from "react";
import { Image } from "@/components/app-image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronUp } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";
import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";
import {
  formatRelativeListingTime,
  shouldShowListingTime,
} from "@/features/ads/utils/format-relative-time";
import type { MapMarkerItem } from "@/features/map/api/map.types";
import { formatMapPrice } from "@/features/map/map.utils";
import { processStatusToneClass } from "@/features/products/utils/process-status";

type MapProductRailProps = {
  items: MapMarkerItem[];
  selectedId: number | null;
  onSelect: (item: MapMarkerItem) => void;
  searchQuery?: string;
  hidden?: boolean;
  /** Bumps when the user pans/zooms the map — collapses the rail. */
  collapseSignal?: number;
};

const buildProductsOnMapHref = (searchQuery?: string) => {
  const params = new URLSearchParams({ onMap: "true" });
  const term = searchQuery?.trim();
  if (term) params.set("search", term);
  return `/products?${params.toString()}`;
};

export const MapProductRail = ({
  items,
  selectedId,
  onSelect,
  searchQuery = "",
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
  const productsHref = buildProductsOnMapHref(searchQuery);

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.15 }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-3xl px-3">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_16px_50px_rgba(0,0,0,0.12)]">
          <div className="relative flex w-full items-center gap-2 px-3.5 pb-2.5 pt-3.5">
            <span className="absolute left-1/2 top-1.5 h-1 w-9 -translate-x-1/2 rounded-full bg-gray-200" />
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="min-w-0 flex-1 text-right"
              aria-expanded={expanded}
            >
              <p className="truncate text-[11px] font-semibold text-primary">کاوش سریع</p>
              <p className="truncate text-sm font-bold text-gray-800">
                {expanded ? "محصولات نزدیک روی نقشه" : `${countLabel} محصول روی نقشه`}
              </p>
            </button>
            {expanded ? (
              <Link
                href={productsHref}
                className="shrink-0 rounded-lg px-2 py-1.5 text-[11px] font-bold text-primary transition hover:bg-primary/5 active:scale-95"
              >
                مشاهده همه
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 transition hover:bg-gray-100 active:scale-95"
              aria-label={expanded ? "بستن" : "باز کردن"}
              aria-expanded={expanded}
            >
              {expanded ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
            </button>
          </div>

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
                    const title = item.title.replace(/^\[seed-landing\]\s*/, "");
                    const isNegotiable = Boolean(item.isNegotiable);
                    const price = isNegotiable ? null : formatMapPrice(item.price);
                    const location =
                      item.locationLabel ||
                      [item.cityName, item.provinceName].filter(Boolean).join("، ") ||
                      null;
                    const timeLabel = shouldShowListingTime(item.publishedAt)
                      ? formatRelativeListingTime(item.publishedAt)
                      : null;
                    const weightMeta =
                      item.weightLabel && item.weightUnit
                        ? `${item.weightLabel} ${item.weightUnit}`
                        : item.weightLabel || null;
                    const metaParts = [
                      item.processStatusLabel
                        ? {
                            key: "process",
                            node: (
                              <span
                                className={cn(
                                  "font-semibold",
                                  processStatusToneClass(item.processStatus),
                                )}
                              >
                                {item.processStatusLabel}
                              </span>
                            ),
                          }
                        : null,
                      weightMeta
                        ? {
                            key: "weight",
                            node: (
                              <span className="font-semibold text-gray-700">
                                {weightMeta}
                              </span>
                            ),
                          }
                        : null,
                    ].filter(Boolean) as Array<{ key: string; node: ReactNode }>;
                    const placeTime = [location, timeLabel].filter(Boolean).join(" · ");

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

                        <div
                          className={cn(
                            "flex flex-col gap-1 px-3 py-2.5 transition duration-300",
                            active ? "bg-primary/5" : "bg-white",
                          )}
                        >
                          <p className="line-clamp-2 text-[13px] font-bold leading-5 text-gray-900">
                            {title}
                          </p>

                          {metaParts.length > 0 ? (
                            <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[10px]">
                              {metaParts.map((part, partIndex) => (
                                <Fragment key={part.key}>
                                  {partIndex > 0 ? (
                                    <span className="text-gray-300">|</span>
                                  ) : null}
                                  {part.node}
                                </Fragment>
                              ))}
                            </div>
                          ) : null}

                          {placeTime ? (
                            <p className="truncate text-[10px] text-gray-500">
                              {placeTime}
                            </p>
                          ) : null}

                          <div className="pt-0.5">
                            {isNegotiable ? (
                              <span className="inline-block rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                                توافقی
                              </span>
                            ) : price ? (
                              <span
                                className={cn(
                                  "inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold text-primary",
                                  active ? "bg-primary/15" : "bg-primary/10",
                                )}
                              >
                                {price}
                              </span>
                            ) : (
                              <span className="inline-block rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-400">
                                قیمت اعلام نشده
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}

                  <Link
                    href={productsHref}
                    className="flex w-[132px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-3 text-center transition hover:border-primary/50 hover:bg-primary/10 active:scale-[0.98]"
                  >
                    <span className="flex size-11 items-center justify-center rounded-full bg-primary text-white shadow-md">
                      <ChevronLeft className="size-5" />
                    </span>
                    <span className="text-[13px] font-bold text-gray-800">
                      نمایش همه
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {countLabel} محصول
                    </span>
                  </Link>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
