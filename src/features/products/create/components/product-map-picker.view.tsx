"use client";

import { useCallback, useState } from "react";
import Map, { Marker, type MarkerDragEvent } from "react-map-gl/maplibre";
import { Crosshair, LocateFixed, Maximize2, X } from "lucide-react";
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

const DEFAULT_CENTER = { latitude: 32.4279, longitude: 53.688 };

const ProductMapMarker = ({
  draggable = false,
  label = "محصول",
}: {
  draggable?: boolean;
  label?: string;
}) => (
  <div className="relative flex flex-col items-center">
    <div className="absolute -bottom-1 size-10 animate-ping rounded-full bg-emerald-500/25" />
    <div className="relative z-10 flex flex-col items-center drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)]">
      <div className="rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
        {label}
      </div>
      <div className="mt-1 flex size-11 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-emerald-500 to-emerald-700 shadow-lg">
        <LocateFixed className="size-5 text-white" strokeWidth={2.4} />
      </div>
      <div className="h-3 w-3 -mt-1 rotate-45 rounded-sm bg-emerald-700 shadow-sm" />
    </div>
    {draggable ? (
      <span className="mt-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white">
        بکشید یا روی نقشه بزنید
      </span>
    ) : null}
  </div>
);

type ProductMapPickerProps = {
  latitude?: number;
  longitude?: number;
  onChange: (coords: { latitude: number; longitude: number } | null) => void;
  disabled?: boolean;
  className?: string;
  markerLabel?: string;
  /** Aval: required when process status is قبل از برداشت */
  required?: boolean;
  error?: string | null;
  /** When true, parent renders its own title — hide built-in header */
  hideHeader?: boolean;
};

export const ProductMapPicker = ({
  latitude,
  longitude,
  onChange,
  disabled = false,
  className,
  markerLabel = "محصول",
  required = false,
  error,
  hideHeader = false,
}: ProductMapPickerProps) => {
  const [fullscreen, setFullscreen] = useState(false);

  const hasPin = latitude != null && longitude != null;
  const center = hasPin ? { latitude, longitude } : DEFAULT_CENTER;

  const setCoords = useCallback(
    (lat: number, lng: number) => {
      onChange({ latitude: lat, longitude: lng });
    },
    [onChange],
  );

  const handleMarkerDrag = useCallback(
    (event: MarkerDragEvent) => {
      setCoords(event.lngLat.lat, event.lngLat.lng);
    },
    [setCoords],
  );

  const renderMap = (interactive: boolean, height: string, draggableMarker: boolean) => (
    <Map
      initialViewState={{
        ...center,
        zoom: hasPin ? 14 : 5,
      }}
      mapStyle={MAP_STYLE}
      style={{ width: "100%", height }}
      scrollZoom={interactive && !disabled}
      dragPan={interactive && !disabled}
      dragRotate={false}
      pitchWithRotate={false}
      doubleClickZoom={interactive && !disabled}
      touchZoomRotate={interactive && !disabled}
      attributionControl={interactive ? { compact: true } : false}
      onClick={
        interactive && !disabled
          ? (event) => {
              setCoords(event.lngLat.lat, event.lngLat.lng);
            }
          : undefined
      }
    >
      {hasPin ? (
        <Marker
          longitude={longitude!}
          latitude={latitude!}
          anchor="bottom"
          draggable={draggableMarker && !disabled}
          onDragEnd={handleMarkerDrag}
        >
          <ProductMapMarker draggable={draggableMarker} label={markerLabel} />
        </Marker>
      ) : null}
    </Map>
  );

  return (
    <>
      <div className={cn("space-y-2", className)}>
        {!hideHeader ? (
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1 text-sm font-semibold text-foreground">
                انتخاب موقعیت روی نقشه
                {required ? (
                  <sup className="text-base font-bold text-destructive">*</sup>
                ) : (
                  <span className="text-xs font-normal text-muted-foreground">(اختیاری)</span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {required
                  ? "برای وضعیت قبل از برداشت، انتخاب موقعیت روی نقشه الزامی است"
                  : "با ثبت موقعیت، خریدار محل محصول را دقیق‌تر می‌بیند"}
              </p>
            </div>
            {hasPin && !required ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(null)}
                className="text-xs font-semibold text-destructive disabled:opacity-60"
              >
                حذف
              </button>
            ) : null}
          </div>
        ) : hasPin && !required ? (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(null)}
              className="text-xs font-semibold text-destructive disabled:opacity-60"
            >
              حذف
            </button>
          </div>
        ) : null}

        {required ? (
          <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-800">
            با ثبت موقعیت، خریدار می‌تواند دقیق‌تر محل محصول شما را ببیند و سریع‌تر هماهنگ شود.
          </div>
        ) : null}

        <div
          className={cn(
            "overflow-hidden rounded-xl border bg-muted/30 shadow-sm",
            error ? "border-destructive ring-1 ring-destructive/30" : "border-border",
            required && !hasPin ? "border-destructive/40" : null,
          )}
        >
          <button
            type="button"
            disabled={disabled}
            onClick={() => setFullscreen(true)}
            className="relative block w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="باز کردن نقشه"
          >
            {renderMap(false, "180px", false)}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            {!hasPin ? (
              <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-rose-700">
                <LocateFixed className="size-8 opacity-90" />
                <span className="text-sm font-semibold">کلیک کنید</span>
              </span>
            ) : (
              <span className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-800 shadow">
                <Maximize2 className="size-3.5" />
                ویرایش موقعیت
              </span>
            )}
          </button>
        </div>

        {hasPin ? (
          <p className="text-center text-[11px] text-muted-foreground" dir="ltr">
            {latitude!.toFixed(5)}, {longitude!.toFixed(5)}
          </p>
        ) : null}

        {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}
      </div>

      {fullscreen ? (
        <div className="fixed inset-0 z-[400] flex flex-col bg-background">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="flex items-center gap-1 text-sm font-bold">
              انتخاب موقعیت روی نقشه
              {required ? <sup className="text-base font-bold text-destructive">*</sup> : null}
            </p>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex size-9 items-center justify-center rounded-full bg-muted"
              aria-label="بستن"
            >
              <X className="size-5" />
            </button>
          </div>
          <p className="border-b border-border bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
            {required
              ? "برای وضعیت قبل از برداشت، موقعیت روی نقشه الزامی است — روی نقشه لمس کنید یا نشانگر را بکشید"
              : "روی نقشه لمس کنید یا نشانگر سبز را بکشید تا موقعیت دقیق محصول ثبت شود"}
          </p>
          <div className="relative min-h-0 flex-1">
            {renderMap(true, "100%", true)}
            {!hasPin ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="rounded-full border-2 border-emerald-500/30 p-3">
                  <Crosshair className="size-8 text-emerald-600/80" />
                </div>
              </div>
            ) : null}
          </div>
          <div className="space-y-2 border-t border-border p-4">
            {hasPin ? (
              <p className="text-center text-xs text-muted-foreground" dir="ltr">
                {latitude!.toFixed(6)}, {longitude!.toFixed(6)}
              </p>
            ) : required ? (
              <p className="text-center text-xs font-medium text-destructive">
                موقعیت را روی نقشه انتخاب کنید
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              disabled={required && !hasPin}
              className="w-full rounded-xl bg-newreezGreen py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              تایید موقعیت
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
};
