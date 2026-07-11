"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import type { MapMarkerItem } from "@/features/map/api/map.types";
import { formatMapPrice } from "@/features/map/map.utils";

type MapProductRailProps = {
  items: MapMarkerItem[];
  selectedId: number | null;
  onSelect: (item: MapMarkerItem) => void;
  hidden?: boolean;
};

export const MapProductRail = ({
  items,
  selectedId,
  onSelect,
  hidden = false,
}: MapProductRailProps) => {
  if (hidden || items.length === 0) return null;

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.15 }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto">
        <div className="mb-2 flex items-end justify-between px-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-lime-200/80">کاوش سریع</p>
            <p className="text-sm font-bold text-white">محصولات نزدیک روی نقشه</p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/80 backdrop-blur">
            {items.length.toLocaleString("fa-IR")} مورد
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.slice(0, 24).map((item, index) => {
            const active = selectedId === item.id;
            const price = formatMapPrice(item.price);
            const location =
              item.locationLabel ||
              [item.cityName, item.provinceName].filter(Boolean).join("، ") ||
              "ایران";

            return (
              <motion.button
                key={`${item.kind}-${item.id}`}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + index * 0.03 }}
                onClick={() => onSelect(item)}
                className={cn(
                  "relative w-[168px] shrink-0 overflow-hidden rounded-[1.35rem] border text-right shadow-2xl transition",
                  active
                    ? "border-lime-300/70 bg-[#10261a]/95 ring-2 ring-lime-300/40"
                    : "border-white/12 bg-[#0b1f14]/82 hover:border-lime-300/35",
                )}
              >
                <div className="relative h-24 w-full overflow-hidden">
                  {item.coverImage ? (
                    <Image
                      src={item.coverImage}
                      alt={item.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="168px"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-800 to-lime-700 text-white/60">
                      <MapPin className="size-7" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f14] via-transparent to-transparent" />
                  {price ? (
                    <span className="absolute bottom-2 right-2 rounded-full bg-lime-300 px-2 py-0.5 text-[10px] font-black text-[#052e16]">
                      {price.replace(" تومان", "")}
                    </span>
                  ) : null}
                </div>
                <div className="space-y-1 px-3 py-2.5">
                  <p className="line-clamp-1 text-xs font-bold text-white">{item.title}</p>
                  <p className="line-clamp-1 text-[10px] text-white/50">{location}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
