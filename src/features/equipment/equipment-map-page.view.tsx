"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { parseAsInteger, useQueryState } from "nuqs";
import MapGL, { Marker, type MapRef } from "react-map-gl/maplibre";
import { ChevronLeft, List, Loader2, LocateFixed, MapPinOff, X } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

import { Button } from "@/components/ui/button";
import { useEquipmentMarkers } from "@/features/equipment/api/use-equipment.api";
import {
  AvailabilityBadge,
  EquipmentKindIcon,
} from "@/features/equipment/components/equipment-badges";
import {
  equipmentListPath,
} from "@/features/equipment/equipment-routes";
import {
  EQUIPMENT_KIND_LABELS,
  PRICING_BASIS_LABELS,
  type EquipmentKind,
  type EquipmentMarker,
} from "@/features/equipment/types";
import { formatCurrency } from "@/lib/format-currency";
import { acquireBestPosition, type UserGeoPosition } from "@/features/map/map-geolocation";
import { IRAN_CENTER, DEFAULT_MAP_STYLE } from "@/features/map/map.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { cn } from "@/lib/utils";

const formatPriceAmount = (value?: string | number | null): string | null => {
  if (value == null || value === "") return null;
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num) || num <= 0) return null;
  return formatCurrency(num);
};

type EquipmentMapPageViewProps = {
  kind: EquipmentKind;
};

export const EquipmentMapPageView = ({ kind }: EquipmentMapPageViewProps) => {
  const mapRef = useRef<MapRef>(null);
  const [focusParam] = useQueryState("focus", parseAsInteger);
  const focusId = focusParam && focusParam > 0 ? focusParam : null;
  const [userLocation, setUserLocation] = useState<UserGeoPosition | null>(null);
  const [selected, setSelected] = useState<EquipmentMarker | null>(null);
  const [locating, setLocating] = useState(false);
  const focusHandled = useRef(false);

  const markersQuery = useEquipmentMarkers({
    equipmentKind: kind,
    latitude: userLocation?.latitude,
    longitude: userLocation?.longitude,
    limit: 1000,
  });

  const markers = useMemo(() => markersQuery.data ?? [], [markersQuery.data]);
  const isLoadingMarkers = markersQuery.isLoading;
  const isEmpty = !isLoadingMarkers && markers.length === 0;
  const listHref = equipmentListPath(kind);

  useEffect(() => {
    void (async () => {
      setLocating(true);
      try {
        const position = await acquireBestPosition();
        setUserLocation(position);
        if (!focusId) {
          mapRef.current?.flyTo({
            center: [position.longitude, position.latitude],
            zoom: 10,
            duration: 1000,
          });
        }
      } catch {
        // keep Iran overview
      } finally {
        setLocating(false);
      }
    })();
  }, [focusId]);

  useEffect(() => {
    if (!focusId || focusHandled.current || !markers.length) return;
    const target = markers.find((marker) => marker.id === focusId);
    if (!target) return;
    focusHandled.current = true;
    setSelected(target);
    mapRef.current?.flyTo({
      center: [target.longitude, target.latitude],
      zoom: 12,
      duration: 800,
    });
  }, [focusId, markers]);

  const locateMe = async () => {
    setLocating(true);
    try {
      const position = await acquireBestPosition();
      setUserLocation(position);
      mapRef.current?.flyTo({
        center: [position.longitude, position.latitude],
        zoom: 11,
        duration: 800,
      });
    } finally {
      setLocating(false);
    }
  };

  const sorted = useMemo(
    () =>
      [...markers].sort((a, b) => {
        if (a.distanceKm == null && b.distanceKm == null) return 0;
        if (a.distanceKm == null) return 1;
        if (b.distanceKm == null) return -1;
        return a.distanceKm - b.distanceKm;
      }),
    [markers],
  );

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background" dir="rtl">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-linear-to-b from-background via-background/80 to-transparent pb-10 pt-3">
        <div className="pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-2 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="shrink-0 gap-1.5 rounded-full shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]"
            >
              <Link href={listHref}>
                <List className="size-4" />
                لیست
              </Link>
            </Button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/95 px-3 py-1.5 text-xs font-semibold text-foreground shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)] backdrop-blur">
              <EquipmentKindIcon
                kind={kind}
                className={cn("size-3.5", kind === "DRONE" ? "text-sky-600" : "text-amber-600")}
              />
              {EQUIPMENT_KIND_LABELS[kind]}
            </span>
          </div>

          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="shrink-0 rounded-full shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]"
            onClick={locateMe}
            disabled={locating}
            aria-label="موقعیت من"
          >
            {locating ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
          </Button>
        </div>

        {isLoadingMarkers || isEmpty ? (
          <div className="pointer-events-none mx-auto mt-2 flex w-full max-w-md justify-center px-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/95 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur">
              {isLoadingMarkers ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  در حال بارگذاری {EQUIPMENT_KIND_LABELS[kind]}...
                </>
              ) : (
                <>
                  <MapPinOff className="size-3.5" />
                  موردی پیدا نشد
                </>
              )}
            </span>
          </div>
        ) : null}
      </div>

      <MapGL
        ref={mapRef}
        initialViewState={IRAN_CENTER}
        mapStyle={DEFAULT_MAP_STYLE}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
        onClick={() => setSelected(null)}
      >
        {userLocation ? (
          <Marker longitude={userLocation.longitude} latitude={userLocation.latitude} anchor="center">
            <span className="relative flex size-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60" />
              <span className="relative inline-flex size-4 rounded-full border-2 border-white bg-blue-500 shadow" />
            </span>
          </Marker>
        ) : null}
        {markers.map((marker) => {
          const isSelected = selected?.id === marker.id;
          return (
            <Marker
              key={marker.id}
              longitude={marker.longitude}
              latitude={marker.latitude}
              anchor="bottom"
              onClick={(event) => {
                event.originalEvent.stopPropagation();
                setSelected(marker);
                mapRef.current?.flyTo({
                  center: [marker.longitude, marker.latitude],
                  duration: 500,
                });
              }}
            >
              <div className={cn("flex cursor-pointer flex-col items-center", isSelected && "z-10")}>
                <div
                  className={cn(
                    "relative flex size-10 items-center justify-center rounded-full border-2 border-white text-white shadow-lg transition-transform duration-200",
                    marker.equipmentKind === "DRONE" ? "bg-sky-600" : "bg-amber-600",
                    !marker.isAvailable && "opacity-90 saturate-50",
                    isSelected && "scale-125 ring-2 ring-primary ring-offset-1",
                  )}
                >
                  <EquipmentKindIcon kind={marker.equipmentKind} className="size-5" />
                  <span
                    className={cn(
                      "absolute -left-0.5 -top-0.5 size-3 rounded-full border-2 border-white",
                      marker.isAvailable ? "bg-emerald-500" : "bg-rose-500",
                    )}
                    title={marker.isAvailable ? "آماده کار" : "مشغول"}
                  />
                </div>
                <span
                  className={cn(
                    "-mt-px size-0 border-x-8 border-t-8 border-x-transparent",
                    marker.equipmentKind === "DRONE" ? "border-t-sky-600" : "border-t-amber-600",
                  )}
                />
              </div>
            </Marker>
          );
        })}
      </MapGL>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-background/70 to-transparent pb-3 pt-6">
        <div className="pointer-events-auto mx-auto w-full max-w-md space-y-2 px-3">
          {selected ? (
            <div className="relative overflow-hidden rounded-2xl bg-white shadow-[0_18px_44px_-16px_rgba(15,23,42,0.6)] ring-1 ring-black/5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute left-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
                aria-label="بستن"
              >
                <X className="size-4" />
              </button>

              <Link href={`/equipment/${selected.id}`} className="block">
                <div className="flex gap-3 p-3 pb-2.5">
                  <div className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-black/5">
                    {selected.coverImage ? (
                      <Image
                        src={resolveStorageUrl(selected.coverImage) ?? selected.coverImage}
                        alt={selected.title}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="72px"
                      />
                    ) : (
                      <div
                        className={cn(
                          "flex size-full items-center justify-center text-white",
                          selected.equipmentKind === "DRONE" ? "bg-sky-600/90" : "bg-amber-600/90",
                        )}
                      >
                        <EquipmentKindIcon kind={selected.equipmentKind} className="size-8 opacity-90" />
                      </div>
                    )}

                    <span
                      className={cn(
                        "absolute bottom-1 right-1 inline-flex items-center justify-center rounded-md px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm",
                        selected.equipmentKind === "DRONE" ? "bg-sky-600" : "bg-amber-600",
                      )}
                    >
                      {EQUIPMENT_KIND_LABELS[selected.equipmentKind]}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2 pe-7">
                      <h2 className="line-clamp-1 text-[13.5px] font-bold leading-snug text-foreground">
                        {selected.title}
                      </h2>
                      <AvailabilityBadge available={selected.isAvailable} className="shrink-0" />
                    </div>

                    {selected.businessName || selected.distanceKm != null ? (
                      <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                        {[
                          selected.businessName,
                          selected.distanceKm != null
                            ? `${selected.distanceKm.toLocaleString("fa-IR")} کیلومتر فاصله`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}

                    <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1 text-[13px] font-extrabold text-primary">
                      {formatPriceAmount(selected.priceRate) ?? "توافقی"}
                      {formatPriceAmount(selected.priceRate) ? (
                        <span className="text-[10px] font-medium text-muted-foreground">
                          تومان / {PRICING_BASIS_LABELS[selected.pricingBasis]}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/60 px-3 py-2">
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {selected.includesOperator ? "همراه با اپراتور" : "بدون اپراتور"}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-primary">
                    مشاهده جزئیات
                    <ChevronLeft size={13} strokeWidth={2.5} />
                  </span>
                </div>
              </Link>
            </div>
          ) : null}

          {sorted.length > 0 ? (
            <div className="scrollbar-none flex gap-2.5 overflow-x-auto pb-1 pt-0.5">
              {sorted.slice(0, 12).map((marker) => {
                const isActive = selected?.id === marker.id;
                const priceAmount = formatPriceAmount(marker.priceRate);

                return (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => {
                      setSelected(marker);
                      mapRef.current?.flyTo({
                        center: [marker.longitude, marker.latitude],
                        zoom: 12,
                        duration: 600,
                      });
                    }}
                    className={cn(
                      "w-52 shrink-0 overflow-hidden rounded-xl bg-white text-right shadow-[0_10px_26px_-14px_rgba(15,23,42,0.55)] ring-1 transition duration-200 active:scale-[0.98]",
                      isActive ? "ring-primary/60" : "ring-black/5",
                    )}
                  >
                    <span className="flex items-center gap-2.5 p-2">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {marker.coverImage ? (
                          <Image
                            src={resolveStorageUrl(marker.coverImage) ?? marker.coverImage}
                            alt={marker.title}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <span
                            className={cn(
                              "flex size-full items-center justify-center text-white",
                              marker.equipmentKind === "DRONE" ? "bg-sky-600/90" : "bg-amber-600/90",
                            )}
                          >
                            <EquipmentKindIcon kind={marker.equipmentKind} className="size-5" />
                          </span>
                        )}

                        <span
                          className={cn(
                            "absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white",
                            marker.isAvailable ? "bg-emerald-500" : "bg-rose-500",
                          )}
                        />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-bold leading-snug text-foreground">
                          {marker.title}
                        </span>

                        <span className="mt-0.5 block truncate text-[9.5px] text-muted-foreground">
                          {marker.distanceKm != null
                            ? `${marker.distanceKm.toLocaleString("fa-IR")} کیلومتر`
                            : marker.businessName}
                        </span>

                        <span className="mt-0.5 block truncate text-[11px] font-extrabold text-primary">
                          {priceAmount ?? "توافقی"}
                          {priceAmount ? (
                            <span className="ms-0.5 text-[8.5px] font-medium text-muted-foreground">
                              تومان / {PRICING_BASIS_LABELS[marker.pricingBasis]}
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
