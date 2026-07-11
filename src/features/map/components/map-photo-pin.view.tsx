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

export const MapPhotoPin = ({ item, selected = false, onClick }: MapPhotoPinProps) => {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn(
        "group relative -translate-x-1/2 -translate-y-full outline-none transition duration-300",
        selected ? "z-20 scale-110" : "z-10 hover:scale-105",
      )}
      aria-label={item.title}
    >
      {selected ? (
        <span className="map-pin-pulse absolute left-1/2 top-[42%] size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-300/35" />
      ) : null}

      <span
        className={cn(
          "relative flex size-[52px] items-center justify-center overflow-hidden rounded-full border-[3px] shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition",
          selected
            ? "border-lime-300 ring-4 ring-lime-300/35"
            : "border-white/95 ring-2 ring-emerald-950/20",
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
          <span className="flex size-full items-center justify-center bg-gradient-to-br from-lime-400 to-emerald-700 text-white">
            <MapPin className="size-5" />
          </span>
        )}
      </span>

      <span
        className={cn(
          "mx-auto mt-[-2px] block h-0 w-0 border-x-[7px] border-t-[10px] border-x-transparent drop-shadow-md",
          selected ? "border-t-lime-300" : "border-t-white",
        )}
      />
    </button>
  );
};
