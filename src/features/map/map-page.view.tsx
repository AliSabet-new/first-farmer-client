"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import MapGL, {
  Layer,
  Marker,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import type { GeoJSONSource } from "maplibre-gl";
import { motion } from "framer-motion";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { ChevronRight, LocateFixed, Wheat } from "lucide-react";
import { toast } from "sonner";
import "maplibre-gl/dist/maplibre-gl.css";

import { useMapMarkers } from "@/features/map/api/use-map-markers.api";
import type { MapBaseStyleId, MapMarkerItem } from "@/features/map/api/map.types";
import { MapMarkerSheet } from "@/features/map/components/map-marker-sheet.view";
import { MapPhotoPin } from "@/features/map/components/map-photo-pin.view";
import { MapProductRail } from "@/features/map/components/map-product-rail.view";
import { MapStyleDock } from "@/features/map/components/map-style-dock.view";
import {
  fetchDrivingRoute,
  IRAN_CENTER,
  MAP_STYLES,
  markersToGeoJson,
  selectedMarkerGeoJson,
} from "@/features/map/map.utils";

const CLUSTER_LAYER_ID = "map-clusters";
const CLUSTER_GLOW_LAYER_ID = "map-clusters-glow";
const CLUSTER_COUNT_LAYER_ID = "map-cluster-count";
const UNCLUSTERED_HIT_LAYER_ID = "map-unclustered-hit";
const SELECTED_PULSE_LAYER_ID = "map-selected-pulse";
const ROUTE_GLOW_LAYER_ID = "nav-route-glow";
const ROUTE_LAYER_ID = "nav-route-line";
const ROUTE_SOURCE_ID = "nav-route";
const MARKERS_SOURCE_ID = "map-markers";
const SELECTED_SOURCE_ID = "map-selected";

const INTERACTIVE_LAYER_IDS = [CLUSTER_LAYER_ID, UNCLUSTERED_HIT_LAYER_ID];
const PRODUCT_LAYERS = ["products"] as const;
const PHOTO_PIN_MIN_ZOOM = 9.5;
const MAP_LAYER_OPTIONS = ["dark", "streets", "satellite"] as const satisfies readonly MapBaseStyleId[];

const mapLayerParser = parseAsStringEnum<MapBaseStyleId>([...MAP_LAYER_OPTIONS])
  .withDefault("dark")
  .withOptions({ history: "replace", shallow: true });

const markerKey = (item: Pick<MapMarkerItem, "kind" | "id">) => `${item.kind}:${item.id}`;

const readNumberProp = (
  feature: { properties?: Record<string, unknown> | null },
  key: string,
) => {
  const value = feature.properties?.[key];
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

export const MapPageView = () => {
  const router = useRouter();
  const mapRef = useRef<MapRef>(null);
  const didFitBounds = useRef(false);

  const [baseStyle, setBaseStyle] = useQueryState("layer", mapLayerParser);
  const [selected, setSelected] = useState<MapMarkerItem | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(
    null,
  );
  const [routeGeoJson, setRouteGeoJson] = useState<GeoJSON.FeatureCollection | null>(null);
  const [routeMeta, setRouteMeta] = useState<{ distanceKm: number; durationMin: number } | null>(
    null,
  );
  const [isRouting, setIsRouting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [cursor, setCursor] = useState<"grab" | "pointer">("grab");
  const [zoom, setZoom] = useState(IRAN_CENTER.zoom);
  const [visiblePinIds, setVisiblePinIds] = useState<number[]>([]);

  const { data, isLoading, isError, isFetching } = useMapMarkers([...PRODUCT_LAYERS], 80);

  const items = data?.items ?? [];
  const productCount = data?.counts?.products ?? items.length;
  const geojson = useMemo(() => markersToGeoJson(items), [items]);
  const selectedGeo = useMemo(() => selectedMarkerGeoJson(selected), [selected]);
  const showPhotoPins = zoom >= PHOTO_PIN_MIN_ZOOM;

  const itemsByKey = useMemo(() => {
    const lookup = new Map<string, MapMarkerItem>();
    for (const item of items) lookup.set(markerKey(item), item);
    return lookup;
  }, [items]);

  const itemsById = useMemo(() => {
    const lookup = new Map<number, MapMarkerItem>();
    for (const item of items) lookup.set(item.id, item);
    return lookup;
  }, [items]);

  const visiblePins = useMemo(() => {
    if (!showPhotoPins) return [];
    return visiblePinIds
      .map((id) => itemsById.get(id))
      .filter((item): item is MapMarkerItem => item != null);
  }, [itemsById, showPhotoPins, visiblePinIds]);

  const clearRoute = useCallback(() => {
    setRouteGeoJson(null);
    setRouteMeta(null);
  }, []);

  const syncVisiblePins = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentZoom = map.getZoom();
    setZoom(currentZoom);

    if (currentZoom < PHOTO_PIN_MIN_ZOOM) {
      setVisiblePinIds([]);
      return;
    }

    try {
      const features = map.querySourceFeatures(MARKERS_SOURCE_ID, {
        filter: ["!", ["has", "point_count"]],
      });

      const ids = new Set<number>();
      for (const feature of features) {
        const id = readNumberProp(feature, "id");
        if (id != null) ids.add(id);
      }
      setVisiblePinIds([...ids]);
    } catch {
      setVisiblePinIds(items.map((item) => item.id));
    }
  }, [items]);

  const focusItem = useCallback(
    (item: MapMarkerItem) => {
      setSelected(item);
      clearRoute();
      mapRef.current?.easeTo({
        center: [item.longitude, item.latitude],
        zoom: Math.max(mapRef.current.getZoom(), 13),
        duration: 700,
        padding: { bottom: 320, top: 100, left: 40, right: 40 },
      });
    },
    [clearRoute],
  );

  const resolveUserLocation = useCallback(async () => {
    if (userLocation) return userLocation;

    if (!navigator.geolocation) {
      toast.error("موقعیت‌یابی در این دستگاه پشتیبانی نمی‌شود");
      return null;
    }

    return new Promise<{ latitude: number; longitude: number } | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setUserLocation(next);
          resolve(next);
        },
        () => {
          toast.error("اجازه دسترسی به موقعیت مکانی لازم است");
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12_000 },
      );
    });
  }, [userLocation]);

  const goToMyLocation = useCallback(async () => {
    setIsLocating(true);
    try {
      const loc = await resolveUserLocation();
      if (!loc || !mapRef.current) return;
      mapRef.current.easeTo({
        center: [loc.longitude, loc.latitude],
        zoom: Math.max(mapRef.current.getZoom(), 13),
        duration: 800,
      });
    } finally {
      setIsLocating(false);
    }
  }, [resolveUserLocation]);

  const handleNavigate = useCallback(async () => {
    if (!selected) return;

    setIsRouting(true);
    try {
      const origin = await resolveUserLocation();
      if (!origin) return;

      const route = await fetchDrivingRoute(origin, {
        latitude: selected.latitude,
        longitude: selected.longitude,
      });

      if (!route) {
        toast.error("مسیر پیدا نشد — می‌توانید از Google Maps استفاده کنید");
        return;
      }

      setRouteMeta({ distanceKm: route.distanceKm, durationMin: route.durationMin });
      setRouteGeoJson({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {},
            geometry: route.geometry,
          },
        ],
      });

      const map = mapRef.current;
      if (map) {
        const coords = route.geometry.coordinates;
        if (coords.length > 1) {
          const lngs = coords.map((c) => c[0]);
          const lats = coords.map((c) => c[1]);
          map.fitBounds(
            [
              [Math.min(...lngs), Math.min(...lats)],
              [Math.max(...lngs), Math.max(...lats)],
            ],
            { padding: 100, duration: 1100, maxZoom: 14 },
          );
        }
      }
    } finally {
      setIsRouting(false);
    }
  }, [resolveUserLocation, selected]);

  const handleMapClick = useCallback(
    async (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) {
        setSelected(null);
        return;
      }

      if (feature.layer?.id === CLUSTER_LAYER_ID) {
        const clusterId = readNumberProp(feature, "cluster_id");
        if (clusterId == null) return;

        const map = mapRef.current;
        const source = map?.getSource(MARKERS_SOURCE_ID) as GeoJSONSource | undefined;
        if (!map || !source) return;

        try {
          const nextZoom = await source.getClusterExpansionZoom(clusterId);
          const [longitude, latitude] = (feature.geometry as GeoJSON.Point).coordinates;
          map.easeTo({ center: [longitude, latitude], zoom: nextZoom, duration: 600 });
        } catch {
          /* ignore */
        }
        return;
      }

      if (feature.layer?.id === UNCLUSTERED_HIT_LAYER_ID) {
        const id = readNumberProp(feature, "id");
        const kind = (feature.properties?.kind as MapMarkerItem["kind"] | undefined) ?? "product";
        if (id == null) return;
        const item = itemsByKey.get(`${kind}:${id}`);
        if (item) focusItem(item);
      }
    },
    [focusItem, itemsByKey],
  );

  useEffect(() => {
    if (didFitBounds.current || items.length === 0 || !mapRef.current) return;

    const lngs = items.map((item) => item.longitude);
    const lats = items.map((item) => item.latitude);
    mapRef.current.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      {
        padding: { top: 120, bottom: 180, left: 60, right: 60 },
        duration: 1400,
        maxZoom: 11.5,
      },
    );
    didFitBounds.current = true;
  }, [items]);

  const statusLabel = isLoading || isFetching
    ? "در حال کشف محصولات…"
    : isError
      ? "خطا در دریافت نقاط"
      : `${productCount.toLocaleString("fa-IR")} محصول زنده روی نقشه`;

  return (
    <div className="map-experience fixed inset-0 z-[200] overflow-hidden bg-[#020806]">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes mapPinPulse {
          0% { transform: translate(-50%, -50%) scale(0.55); opacity: 0.7; }
          70% { transform: translate(-50%, -50%) scale(1.35); opacity: 0; }
          100% { transform: translate(-50%, -50%) scale(1.35); opacity: 0; }
        }
        @keyframes mapAurora {
          0%, 100% { opacity: 0.45; transform: translate3d(0,0,0) scale(1); }
          50% { opacity: 0.75; transform: translate3d(2%, -1%, 0) scale(1.05); }
        }
        .map-pin-pulse {
          animation: mapPinPulse 1.8s ease-out infinite;
        }
        .map-aurora {
          animation: mapAurora 10s ease-in-out infinite;
        }
        .map-experience .maplibregl-ctrl-attrib {
          background: rgba(2, 8, 6, 0.72) !important;
          color: rgba(255, 255, 255, 0.5) !important;
          border-radius: 999px !important;
          margin: 0 10px 10px 0 !important;
          backdrop-filter: blur(12px);
        }
        .map-experience .maplibregl-ctrl-attrib a {
          color: rgba(190, 242, 100, 0.9) !important;
        }
      `,
        }}
      />

      <MapGL
        ref={mapRef}
        initialViewState={IRAN_CENTER}
        mapStyle={MAP_STYLES[baseStyle]}
        style={{ width: "100%", height: "100%" }}
        attributionControl={{ compact: true }}
        interactiveLayerIds={INTERACTIVE_LAYER_IDS}
        cursor={cursor}
        onMouseEnter={() => setCursor("pointer")}
        onMouseLeave={() => setCursor("grab")}
        onClick={handleMapClick}
        onMoveEnd={syncVisiblePins}
        onIdle={syncVisiblePins}
        onLoad={syncVisiblePins}
        reuseMaps
      >
        <Source
          id={MARKERS_SOURCE_ID}
          type="geojson"
          data={geojson}
          cluster
          clusterMaxZoom={14}
          clusterRadius={58}
        >
          <Layer
            id={CLUSTER_GLOW_LAYER_ID}
            type="circle"
            filter={["has", "point_count"]}
            paint={{
              "circle-color": "#bef264",
              "circle-radius": ["step", ["get", "point_count"], 34, 8, 44, 20, 56],
              "circle-opacity": 0.18,
              "circle-blur": 0.7,
            }}
          />
          <Layer
            id={CLUSTER_LAYER_ID}
            type="circle"
            filter={["has", "point_count"]}
            paint={{
              "circle-color": [
                "step",
                ["get", "point_count"],
                "#d9f99d",
                8,
                "#a3e635",
                20,
                "#65a30d",
              ],
              "circle-radius": ["step", ["get", "point_count"], 22, 8, 28, 20, 36],
              "circle-stroke-width": 3,
              "circle-stroke-color": "rgba(255,255,255,0.95)",
              "circle-opacity": 0.96,
            }}
          />
          <Layer
            id={CLUSTER_COUNT_LAYER_ID}
            type="symbol"
            filter={["has", "point_count"]}
            layout={{
              "text-field": ["get", "point_count_abbreviated"],
              "text-size": 14,
              "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
            }}
            paint={{ "text-color": "#052e16" }}
          />
          <Layer
            id={UNCLUSTERED_HIT_LAYER_ID}
            type="circle"
            filter={["!", ["has", "point_count"]]}
            paint={{
              "circle-radius": showPhotoPins ? 18 : 9,
              "circle-color": showPhotoPins ? "#65a30d" : "#a3e635",
              "circle-opacity": showPhotoPins ? 0 : 0.95,
              "circle-stroke-width": showPhotoPins ? 0 : 3,
              "circle-stroke-color": "#ffffff",
            }}
          />
        </Source>

        {visiblePins.map((item) => (
          <Marker
            key={`pin-${item.id}`}
            longitude={item.longitude}
            latitude={item.latitude}
            anchor="bottom"
            style={{ zIndex: selected?.id === item.id ? 20 : 10 }}
          >
            <MapPhotoPin
              item={item}
              selected={selected?.id === item.id}
              onClick={() => focusItem(item)}
            />
          </Marker>
        ))}

        {userLocation ? (
          <Marker longitude={userLocation.longitude} latitude={userLocation.latitude} anchor="center">
            <span className="relative flex size-4 items-center justify-center">
              <span className="absolute size-8 animate-ping rounded-full bg-lime-300/35" />
              <span className="relative size-3.5 rounded-full border-2 border-white bg-lime-300 shadow-lg" />
            </span>
          </Marker>
        ) : null}

        <Source id={SELECTED_SOURCE_ID} type="geojson" data={selectedGeo}>
          <Layer
            id={SELECTED_PULSE_LAYER_ID}
            type="circle"
            paint={{
              "circle-radius": 42,
              "circle-color": "#bef264",
              "circle-opacity": 0.16,
              "circle-blur": 0.8,
            }}
          />
        </Source>

        {routeGeoJson ? (
          <Source id={ROUTE_SOURCE_ID} type="geojson" data={routeGeoJson}>
            <Layer
              id={ROUTE_GLOW_LAYER_ID}
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": "#bef264",
                "line-width": 14,
                "line-opacity": 0.25,
                "line-blur": 1.4,
              }}
            />
            <Layer
              id={ROUTE_LAYER_ID}
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": "#d9f99d",
                "line-width": 5.5,
                "line-opacity": 0.95,
              }}
            />
          </Source>
        ) : null}
      </MapGL>

      <div className="map-aurora pointer-events-none absolute -left-24 top-10 z-10 h-72 w-72 rounded-full bg-lime-400/20 blur-[90px]" />
      <div
        className="map-aurora pointer-events-none absolute -right-16 top-40 z-10 h-64 w-64 rounded-full bg-emerald-500/15 blur-[80px]"
        style={{ animationDelay: "2s" }}
      />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(2,8,6,0.72)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-40 bg-gradient-to-b from-[#020806]/90 via-[#020806]/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-[#020806]/85 via-[#020806]/35 to-transparent" />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 pt-[max(0.85rem,env(safe-area-inset-top))]">
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="pointer-events-auto mx-auto flex max-w-3xl items-center gap-2.5 px-3"
        >
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-[1.15rem] border border-white/15 bg-black/40 text-white shadow-2xl backdrop-blur-2xl"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>

          <div className="relative min-w-0 flex-1 overflow-hidden rounded-[1.4rem] border border-white/15 bg-black/40 px-4 py-2.5 shadow-2xl backdrop-blur-2xl">
            <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-lime-300/15 to-transparent" />
            <div className="relative flex items-center justify-center gap-2.5">
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-lime-300 to-emerald-500 text-[#052e16] shadow-lg shadow-lime-900/40">
                <Wheat className="size-4" />
              </span>
              <div className="min-w-0 text-center">
                <p className="truncate text-sm font-black text-white">نقشه زنده محصولات</p>
                <p className="truncate text-[11px] text-white/55">{statusLabel}</p>
              </div>
            </div>
          </div>

          <div className="size-12 shrink-0" />
        </motion.div>
      </header>

      <motion.div
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.1 }}
        className="absolute right-3 top-[max(5.75rem,calc(env(safe-area-inset-top)+4.85rem))] z-20 flex flex-col items-end gap-2"
      >
        <MapStyleDock
          baseStyle={baseStyle}
          onBaseStyleChange={(style) => {
            void setBaseStyle(style);
          }}
        />
        <button
          type="button"
          onClick={() => void goToMyLocation()}
          disabled={isLocating}
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-lime-300/40 bg-lime-300 text-[#052e16] shadow-xl shadow-lime-950/25 transition hover:bg-lime-200 disabled:opacity-70"
          aria-label="موقعیت من"
        >
          <LocateFixed className={`size-5 ${isLocating ? "animate-pulse" : ""}`} />
        </button>
      </motion.div>

      {isLoading ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#020806]/35 backdrop-blur-[2px]">
          <div className="rounded-[1.5rem] border border-white/15 bg-black/50 px-5 py-4 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto mb-2 size-8 animate-spin rounded-full border-2 border-lime-300/20 border-t-lime-300" />
            <p className="text-sm font-bold text-white">در حال آماده‌سازی نقشه…</p>
          </div>
        </div>
      ) : null}

      {!isLoading && !isError && items.length === 0 ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-6">
          <div className="max-w-sm rounded-[1.7rem] border border-white/15 bg-black/55 px-5 py-6 text-center shadow-2xl backdrop-blur-2xl">
            <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-lime-300/20 to-emerald-500/10 text-lime-300">
              <Wheat className="size-7" />
            </div>
            <p className="text-base font-black text-white">هنوز محصولی روی نقشه نیست</p>
            <p className="mt-2 text-xs leading-6 text-white/55">
              با ثبت موقعیت روی محصول، اینجا به‌صورت خوشه و پین عکسی دیده می‌شود.
            </p>
          </div>
        </div>
      ) : null}

      <MapProductRail
        items={items}
        selectedId={selected?.id ?? null}
        onSelect={focusItem}
        hidden={Boolean(selected) || items.length === 0}
      />

      <MapMarkerSheet
        item={selected}
        userLocation={userLocation}
        routeMeta={routeMeta}
        isRouting={isRouting}
        onClose={() => {
          setSelected(null);
          clearRoute();
        }}
        onNavigate={() => void handleNavigate()}
        onClearRoute={clearRoute}
      />
    </div>
  );
};
