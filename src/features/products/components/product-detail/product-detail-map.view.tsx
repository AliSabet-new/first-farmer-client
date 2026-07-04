"use client";

import { useState } from "react";
import Map, { Marker } from "react-map-gl/maplibre";
import { MapPin, X } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

import { cn } from "@/lib/utils";

const MAP_STYLE = {
  version: 8 as const,
  sources: {
    osm: {
      type: "raster" as const,
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap",
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster" as const,
      source: "osm",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

type ProductDetailMapProps = {
  latitude: number;
  longitude: number;
  className?: string;
};

export const ProductDetailMap = ({ latitude, longitude, className }: ProductDetailMapProps) => {
  const [fullscreen, setFullscreen] = useState(false);

  const center = { latitude, longitude };
  const initialView = {
    ...center,
    zoom: 13,
  };

  const previewMap = (interactive: boolean, height: string) => (
    <Map
      initialViewState={initialView}
      mapStyle={MAP_STYLE}
      style={{ width: "100%", height }}
      scrollZoom={interactive}
      dragPan={interactive}
      dragRotate={false}
      pitchWithRotate={false}
      doubleClickZoom={interactive}
      touchZoomRotate={interactive}
      attributionControl={interactive ? { compact: true } : false}
    >
      <Marker longitude={longitude} latitude={latitude} anchor="bottom">
        <div className="flex flex-col items-center">
          <div className="rounded-full bg-rose-500 p-1.5 shadow-lg ring-2 ring-white">
            <MapPin className="h-5 w-5 text-white" fill="white" />
          </div>
          <div className="mt-0.5 h-2 w-2 rotate-45 bg-rose-500 shadow-sm" />
        </div>
      </Marker>
    </Map>
  );

  return (
    <>
      <section className={cn("mt-4 px-3", className)}>
        <h2 className="mb-2 text-sm font-bold text-gray-900">موقعیت مکانی</h2>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="relative block w-full cursor-pointer"
            aria-label="مشاهده نقشه بزرگ‌تر"
          >
            {previewMap(false, "150px")}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-800 shadow">
              لمس کنید برای نقشه کامل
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
