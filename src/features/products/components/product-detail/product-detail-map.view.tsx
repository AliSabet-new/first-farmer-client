"use client";

import { useState } from "react";
import Map, { Marker } from "react-map-gl/maplibre";
import { MapPin, X } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

import { cn } from "@/lib/utils";
import { MAP_STYLES } from "@/features/map/map.utils";

type ProductDetailMapProps = {
  latitude: number;
  longitude: number;
  className?: string;
  /** When false, omits the "موقعیت مکانی" heading (e.g. embedded in a contact card). */
  showTitle?: boolean;
  previewHeight?: string;
  /** Controls the preview overlay CTA under the map. */
  listingKind?: "product" | "ad" | "job";
  /** Pin color accent; defaults by listingKind. */
  pinTone?: "rose" | "emerald";
};

const LOCATION_PREVIEW_LABEL: Record<
  NonNullable<ProductDetailMapProps["listingKind"]>,
  string
> = {
  product: "مشاهده موقعیت محصول",
  ad: "مشاهده موقعیت آگهی",
  job: "مشاهده محل کار",
};

const PIN_TONE_CLASS: Record<NonNullable<ProductDetailMapProps["pinTone"]>, string> = {
  rose: "bg-rose-500",
  emerald: "bg-emerald-600",
};

export const ProductDetailMap = ({
  latitude,
  longitude,
  className,
  showTitle = true,
  previewHeight = "150px",
  listingKind = "product",
  pinTone,
}: ProductDetailMapProps) => {
  const [fullscreen, setFullscreen] = useState(false);

  const lat = Number(latitude);
  const lng = Number(longitude);
  const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng);

  if (!hasValidCoords) return null;

  const resolvedPinTone =
    pinTone ?? (listingKind === "job" ? "emerald" : "rose");
  const pinClass = PIN_TONE_CLASS[resolvedPinTone];

  const mapKey = `${lat.toFixed(6)}-${lng.toFixed(6)}`;
  const initialView = {
    latitude: lat,
    longitude: lng,
    zoom: 14,
  };

  const previewMap = (interactive: boolean, height: string) => (
    <Map
      key={`${interactive ? "full" : "preview"}-${mapKey}`}
      initialViewState={initialView}
      mapStyle={MAP_STYLES.openstreet}
      style={{ width: "100%", height }}
      scrollZoom={interactive}
      dragPan={interactive}
      dragRotate={false}
      pitchWithRotate={false}
      doubleClickZoom={interactive}
      touchZoomRotate={interactive}
      attributionControl={interactive ? { compact: true } : false}
      reuseMaps={false}
    >
      <Marker longitude={lng} latitude={lat} anchor="bottom">
        <div className="flex flex-col items-center">
          <div className={cn("rounded-full p-1.5 shadow-lg ring-2 ring-white", pinClass)}>
            <MapPin className="h-5 w-5 text-white" fill="white" />
          </div>
          <div className={cn("mt-0.5 h-2 w-2 rotate-45 shadow-sm", pinClass)} />
        </div>
      </Marker>
    </Map>
  );

  return (
    <>
      <section className={cn(showTitle ? "mt-4 px-3" : undefined, className)}>
        {showTitle ? (
          <h2 className="mb-2 text-sm font-bold text-gray-900">موقعیت مکانی</h2>
        ) : null}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="relative block w-full cursor-pointer"
            aria-label="مشاهده نقشه بزرگ‌تر"
          >
            {previewMap(false, previewHeight)}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-800 shadow">
              {LOCATION_PREVIEW_LABEL[listingKind]}
            </span>
          </button>
        </div>
      </section>

      {fullscreen ? (
        <div className="fixed inset-0 z-[400] flex flex-col bg-white">
          <div className="relative min-h-0 flex-1">
            <div className="absolute inset-0">{previewMap(true, "100%")}</div>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg"
              aria-label="بستن نقشه"
            >
              <X className="h-5 w-5 text-gray-800" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
};
