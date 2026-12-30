"use client";

import { useCallback, useMemo, useState } from "react";
import Map, { Marker, type ViewState } from "react-map-gl/maplibre";
import { LocateFixed, Maximize2, X } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

import { cn } from "@/lib/utils";
import { FORM_MAP_STYLE, IRAN_CENTER } from "@/features/map/map.utils";

const DEFAULT_CENTER = { latitude: IRAN_CENTER.latitude, longitude: IRAN_CENTER.longitude };
const PREVIEW_ZOOM = 14;
/** Country-level view of Iran, slightly closer than the main map. */
const EMPTY_ZOOM = IRAN_CENTER.zoom - 0.2;

const fitIranOverview = (map: {
  fitBounds: (bounds: [[number, number], [number, number]], options?: { padding?: number; duration?: number }) => void;
  getZoom: () => number;
  setZoom: (zoom: number) => void;
}) => {
  map.fitBounds([[20.5, 38.5], [69.5, 43.5]], { padding: 12, duration: 0 });
  map.setZoom(map.getZoom() + 0.5);
};

const ProductMapMarker = ({ label = "محصول" }: { label?: string }) => (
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

const toFiniteCoord = (value: number | undefined | null) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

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

  const pinLat = toFiniteCoord(latitude);
  const pinLng = toFiniteCoord(longitude);
  const hasPin = pinLat != null && pinLng != null;

  const center = useMemo(
    () => (hasPin ? { latitude: pinLat, longitude: pinLng } : DEFAULT_CENTER),
    [hasPin, pinLat, pinLng],
  );

  const [viewState, setViewState] = useState<Partial<ViewState>>(() => ({
    ...center,
    zoom: hasPin ? PREVIEW_ZOOM : EMPTY_ZOOM,
  }));

  /** Live center under the fixed pin while the fullscreen map is open. */
  const [draftCenter, setDraftCenter] = useState(center);

  const openFullscreen = useCallback(() => {
    if (disabled) return;
    const nextCenter = hasPin ? { latitude: pinLat, longitude: pinLng } : DEFAULT_CENTER;
    setDraftCenter(nextCenter);
    setViewState({
      ...nextCenter,
      zoom: hasPin ? PREVIEW_ZOOM : EMPTY_ZOOM,
    });
    setFullscreen(true);
  }, [disabled, hasPin, pinLat, pinLng]);

  const confirmLocation = useCallback(() => {
    const lat = draftCenter.latitude;
    const lng = draftCenter.longitude;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    onChange({ latitude: lat, longitude: lng });
    setFullscreen(false);
  }, [draftCenter, onChange]);

  const closeWithoutConfirm = useCallback(() => {
    setFullscreen(false);
  }, []);

  const previewKey = hasPin
    ? `preview-${pinLat.toFixed(6)}-${pinLng.toFixed(6)}`
    : "preview-empty";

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
            onClick={openFullscreen}
            className="relative block w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="باز کردن نقشه"
          >
            <Map
              key={previewKey}
              initialViewState={{
                latitude: center.latitude,
                longitude: center.longitude,
                zoom: hasPin ? PREVIEW_ZOOM : EMPTY_ZOOM,
              }}
              onLoad={(event) => {
                if (!hasPin) fitIranOverview(event.target);
              }}
              mapStyle={FORM_MAP_STYLE}
              style={{ width: "100%", height: "180px" }}
              scrollZoom={false}
              dragPan={false}
              dragRotate={false}
              pitchWithRotate={false}
              doubleClickZoom={false}
              touchZoomRotate={false}
              attributionControl={{ compact: true }}
              reuseMaps={false}
            >
              {hasPin ? (
                <Marker longitude={pinLng} latitude={pinLat} anchor="bottom" draggable={false}>
                  <ProductMapMarker label={markerLabel} />
                </Marker>
              ) : null}
            </Map>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            {!hasPin ? (
              <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-rose-700">
                <LocateFixed className="size-8 opacity-90" />
                <span className="text-sm font-semibold">انتخاب موقعیت</span>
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
            {pinLat.toFixed(5)}, {pinLng.toFixed(5)}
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
              onClick={closeWithoutConfirm}
              className="inline-flex size-9 items-center justify-center rounded-full bg-muted"
              aria-label="بستن"
            >
              <X className="size-5" />
            </button>
          </div>
          <p className="border-b border-border bg-emerald-50 px-4 py-2 text-xs text-emerald-800">
            نقشه را جابه‌جا کنید تا نشانگر وسط روی موقعیت موردنظر قرار بگیرد، سپس تایید کنید
          </p>
          <div className="relative min-h-0 flex-1">
            <Map
              {...viewState}
              onLoad={(event) => {
                if (!hasPin) {
                  fitIranOverview(event.target);
                  const centerLngLat = event.target.getCenter();
                  setDraftCenter({
                    latitude: centerLngLat.lat,
                    longitude: centerLngLat.lng,
                  });
                }
              }}
              onMove={(event) => setViewState(event.viewState)}
              onMoveEnd={(event) => {
                const { latitude: lat, longitude: lng } = event.viewState;
                if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
                setDraftCenter({ latitude: lat, longitude: lng });
              }}
              mapStyle={FORM_MAP_STYLE}
              style={{ width: "100%", height: "100%" }}
              scrollZoom={!disabled}
              dragPan={!disabled}
              dragRotate={false}
              pitchWithRotate={false}
              doubleClickZoom={!disabled}
              touchZoomRotate={!disabled}
              attributionControl={{ compact: true }}
            />
            {/* Fixed center pin — no map click needed */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="-translate-y-1/2">
                <ProductMapMarker label={markerLabel} />
              </div>
            </div>
          </div>
          <div className="space-y-2 border-t border-border p-4">
            <p className="text-center text-xs text-muted-foreground" dir="ltr">
              {draftCenter.latitude.toFixed(6)}, {draftCenter.longitude.toFixed(6)}
            </p>
            <button
              type="button"
              onClick={confirmLocation}
              disabled={disabled}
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
