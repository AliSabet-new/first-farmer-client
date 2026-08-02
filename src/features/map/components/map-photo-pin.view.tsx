"use client";

import { Image } from "@/components/app-image";

import { cn } from "@/lib/utils";
import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";
import type { MapMarkerItem } from "@/features/map/api/map.types";
import { normalizeProcessStatus } from "@/features/products/utils/process-status";

type MapPhotoPinProps = {
  item: MapMarkerItem;
  selected?: boolean;
  onClick: () => void;
};

const statusChipClass = (processStatus?: string | null) => {
  const status = normalizeProcessStatus(processStatus);
  if (status === "HARVESTING") {
    return "bg-[#ff7a1a] text-white shadow-[0_2px_8px_rgba(255,122,26,0.35)]";
  }
  if (status === "HARVESTED" || status === "READY_TO_HARVEST") {
    return "bg-[#00a86b] text-white shadow-[0_2px_8px_rgba(0,168,107,0.35)]";
  }
  if (status === "PRE_SALE") {
    return "bg-[#e8a317] text-white shadow-[0_2px_8px_rgba(232,163,23,0.35)]";
  }
  if (status === "BEFORE_HARVEST") {
    return "bg-[#0d9488] text-white shadow-[0_2px_8px_rgba(13,148,136,0.3)]";
  }
  return "bg-[#1f2937] text-white shadow-[0_2px_8px_rgba(0,0,0,0.28)]";
};

/**
 * Marker tip (bottom of the triangle) is the geo point.
 * MapLibre Marker uses anchor="bottom" — do not add translate offsets here.
 */
export const MapPhotoPin = ({
  item,
  selected = false,
  onClick,
}: MapPhotoPinProps) => {
  const statusLabel = item.processStatusLabel?.trim() || null;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn(
        "group relative flex flex-col items-center outline-none transition-transform duration-200",
        selected ? "z-30 scale-105" : "z-10 hover:z-20 hover:scale-[1.03]",
      )}
      aria-label={item.title}
    >
      <span className="relative flex flex-col items-center">
        <span
          className={cn(
            "relative z-[1] shrink-0",
            selected ? "size-[48px]" : "size-[44px]",
          )}
        >
          {selected ? (
            <span
              className="map-pin-pulse pointer-events-none absolute left-1/2 top-1/2 size-[68px] rounded-full bg-secondary/40"
              aria-hidden
            />
          ) : null}

          <span
            className={cn(
              "relative flex size-full overflow-hidden rounded-full bg-white shadow-[0_6px_18px_rgba(15,23,42,0.32)]",
              selected
                ? "ring-[2.5px] ring-secondary ring-offset-1 ring-offset-white"
                : "ring-2 ring-white",
            )}
          >
            <Image
              src={resolveMapMarkerCoverUrl(item.coverImage, item.kind)}
              alt=""
              fill
              className="object-cover"
              sizes="48px"
              unoptimized
            />
          </span>

          {statusLabel ? (
            <span
              className={cn(
                "absolute -bottom-1.25 left-1/2 z-4 w-max -translate-x-1/2 whitespace-nowrap rounded-full px-1 py-0.5  text-[9px] font-semibold leading-none tracking-tight ring-1 ring-white/90",
                statusChipClass(item.processStatus),
                selected && "-bottom-1.5 px-2 py-0.5 text-[9px]",
              )}
            >
              {statusLabel}
            </span>
          ) : null}
        </span>

        <span
          className={cn(
            "relative z-0 block h-0 w-0 border-x-[6px] border-t-[9px] border-x-transparent drop-shadow-sm",
            statusLabel ? "mt-1.5" : "mt-0",
            selected ? "border-t-secondary" : "border-t-white",
          )}
          aria-hidden
        />
      </span>
    </button>
  );
};
