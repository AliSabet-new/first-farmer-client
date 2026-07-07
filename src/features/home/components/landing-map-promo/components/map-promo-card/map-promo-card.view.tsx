"use client";

import { Map } from "lucide-react";
import Image from "next/image";

import { Link } from "@/components/link";

import type { MapPromoCardProps } from "@/features/home/components/landing-map-promo/components/map-promo-card/types";

export const MapPromoCard = ({ item }: MapPromoCardProps) => {
  return (
    <div className="h-[220px] min-h-[220px] w-full">
      <Link
        href={item.href}
        className="relative block h-full min-h-[220px] w-full overflow-hidden"
      >
        <Image
          src={item.imageUrl}
          alt={item.alt}
          fill
          unoptimized
          className="object-cover"
        />

        {item.badgeLabel && (
          <div
            className="absolute right-[25px] top-0 z-10 flex h-10 w-fit items-center justify-center rounded-b-lg bg-emerald-700 px-2 text-center text-sm font-[iransans] text-white"
            style={{ pointerEvents: "none" }}
          >
            {item.badgeLabel}
          </div>
        )}

        <span
          className="absolute bottom-4 right-3 z-10 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/25 transition-all duration-200 hover:bg-emerald-500 active:scale-[0.98]"
          style={{ pointerEvents: "none" }}
        >
          {item.ctaLabel}
          <Map size={16} />
        </span>
      </Link>
    </div>
  );
};
