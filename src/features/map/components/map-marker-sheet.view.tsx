"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, MapPinned, Navigation, Route, Sparkles, X } from "lucide-react";

import type { MapMarkerItem } from "@/features/map/api/map.types";
import { buildGoogleMapsDirectionsUrl, formatMapPrice } from "@/features/map/map.utils";

type MapMarkerSheetProps = {
  item: MapMarkerItem | null;
  userLocation: { latitude: number; longitude: number } | null;
  routeMeta: { distanceKm: number; durationMin: number } | null;
  isRouting: boolean;
  onClose: () => void;
  onNavigate: () => void;
  onClearRoute: () => void;
};

export const MapMarkerSheet = ({
  item,
  userLocation,
  routeMeta,
  isRouting,
  onClose,
  onNavigate,
  onClearRoute,
}: MapMarkerSheetProps) => {
  const priceLabel = item ? formatMapPrice(item.price) : null;
  const location = item
    ? item.locationLabel ||
      [item.cityName, item.provinceName].filter(Boolean).join("، ") ||
      "موقعیت ثبت‌شده"
    : "";
  const googleUrl = item
    ? buildGoogleMapsDirectionsUrl(
        { latitude: item.latitude, longitude: item.longitude },
        userLocation,
      )
    : "#";

  return (
    <AnimatePresence>
      {item ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
          <motion.div
            key={item.id}
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-[1.85rem] border border-white/20 bg-[#06140e]/90 shadow-[0_40px_100px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
          >
            <div className="relative h-44 w-full overflow-hidden">
              {item.coverImage ? (
                <Image
                  src={item.coverImage}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 448px) 100vw, 448px"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-900 to-lime-800 text-white/50">
                  <MapPinned className="size-12" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#06140e] via-[#06140e]/45 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent" />

              <button
                type="button"
                onClick={onClose}
                className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/40 p-2 text-white backdrop-blur"
                aria-label="بستن"
              >
                <X className="size-4" />
              </button>

              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-lime-300 px-2.5 py-1 text-[11px] font-black text-[#052e16] shadow-lg shadow-lime-900/30">
                <Sparkles className="size-3" />
                محصول زنده
              </span>

              <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
                <h3 className="line-clamp-2 text-lg font-black leading-8 text-white drop-shadow">
                  {item.title}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-white/65">{location}</p>
              </div>
            </div>

            <div className="space-y-3 px-4 pb-4 pt-1">
              {priceLabel ? (
                <p className="text-xl font-black tracking-tight text-lime-300">{priceLabel}</p>
              ) : (
                <p className="text-sm text-white/45">قیمت اعلام نشده</p>
              )}

              {routeMeta ? (
                <div className="flex items-center justify-between rounded-2xl border border-lime-300/25 bg-lime-300/10 px-3 py-2.5 text-xs text-lime-100">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Route className="size-3.5" />
                    مسیر آماده
                  </span>
                  <span className="tabular-nums">
                    {routeMeta.distanceKm.toFixed(1)} کیلومتر ·{" "}
                    {Math.max(1, Math.round(routeMeta.durationMin))} دقیقه
                  </span>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isRouting}
                  onClick={routeMeta ? onClearRoute : onNavigate}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 text-sm font-semibold text-white transition hover:bg-white/14 disabled:opacity-60"
                >
                  <Navigation className="size-4 text-lime-300" />
                  {isRouting ? "مسیریابی…" : routeMeta ? "پاک‌کردن مسیر" : "مسیریابی"}
                </button>
                <Link
                  href={item.href}
                  className="inline-flex h-12 items-center justify-center rounded-2xl bg-gradient-to-l from-lime-300 via-lime-400 to-emerald-500 text-sm font-black text-[#052e16] shadow-[0_12px_40px_rgba(163,230,53,0.35)]"
                >
                  مشاهده محصول
                </Link>
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-[#0b1f14]"
                >
                  <ExternalLink className="size-4" />
                  باز کردن در Google Maps
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
};
