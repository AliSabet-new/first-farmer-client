"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import type { MapMarkerItem } from "@/features/map/api/map.types";

type MapPhotoPinProps = {
  item: MapMarkerItem;
  selected?: boolean;
  onClick: () => void;
};

/**
 * Marker tip (bottom of the triangle) is the geo point.
 * MapLibre Marker uses anchor="bottom" — do not add translate offsets here.
 */
export const MapPhotoPin = ({ item, selected = false, onClick }: MapPhotoPinProps) => {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn(
        "relative flex flex-col items-center outline-none transition duration-300",
        selected ? "z-20" : "z-10",
      )}
      aria-label={item.title}
    >
      <span className="relative size-[52px] shrink-0">
        {selected ? (
          <span
            className="map-pin-pulse pointer-events-none absolute left-1/2 top-1/2 size-[72px] rounded-full bg-secondary/50"
            aria-hidden
          />
        ) : null}

        <span
          className={cn(
            "relative z-[1] flex size-full items-center justify-center overflow-hidden rounded-full border-[3px] shadow-[0_10px_24px_rgba(0,0,0,0.4)]",
            selected
              ? "border-secondary ring-4 ring-secondary/35"
              : "border-white ring-2 ring-black/10",
          )}
        >
          {item.coverImage ? (
            <Image
              src={item.coverImage}
              alt=""
              fill
              className="object-cover"
              sizes="52px"
              unoptimized
            />
          ) : (
            <span className="flex size-full items-center justify-center bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
              <MapPin className="size-5" />
            </span>
          )}
        </span>
      </span>

      <span
        className={cn(
          "relative z-[1] -mt-px block h-0 w-0 border-x-[7px] border-t-[10px] border-x-transparent",
          selected ? "border-t-secondary" : "border-t-white",
        )}
        aria-hidden
      />
    </button>
  );
};
