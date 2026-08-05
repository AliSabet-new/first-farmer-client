"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MapGL, {
  Layer,
  Marker,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import type { GeoJSONSource } from "maplibre-gl";
import type { FeatureCollection, LineString, Point, Position } from "geojson";
import { motion } from "framer-motion";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { ChevronRight, LocateFixed, Route, Wheat, X } from "lucide-react";
import { toast } from "sonner";
import "maplibre-gl/dist/maplibre-gl.css";

import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useMapMarkers } from "@/features/map/api/use-map-markers.api";
import type {
  MapBaseStyleId,
  MapMarkerItem,
} from "@/features/map/api/map.types";
import { MapMarkerSheet } from "@/features/map/components/map-marker-sheet.view";
import { MapPhotoPin } from "@/features/map/components/map-photo-pin.view";
import { MapProductRail } from "@/features/map/components/map-product-rail.view";
import { MapSearchBar } from "@/features/map/components/map-search-bar.view";
import { MapStyleDock } from "@/features/map/components/map-style-dock.view";
import {
  accuracyCircleGeoJson,
  acquireBestPosition,
  isFreshUserLocation,
  shouldAcceptGeoUpdate,
  watchUserPosition,
  type UserGeoPosition,
} from "@/features/map/map-geolocation";
import {
  fetchDrivingRoute,
  IRAN_BOUNDS,
  IRAN_CENTER,
  IRAN_MAX_ZOOM,
  IRAN_MIN_ZOOM,
  MAP_ON_PRIMARY,
  MAP_PRIMARY,
  MAP_PRIMARY_DEEP,
  MAP_PRIMARY_SOFT,
  MAP_SECONDARY,
  MAP_STYLES,
  markersToGeoJson,
} from "@/features/map/map.utils";

const CLUSTER_LAYER_ID = "map-clusters";
const CLUSTER_GLOW_LAYER_ID = "map-clusters-glow";
const CLUSTER_COUNT_LAYER_ID = "map-cluster-count";
const UNCLUSTERED_HIT_LAYER_ID = "map-unclustered-hit";
const ROUTE_GLOW_LAYER_ID = "nav-route-glow";
const ROUTE_LAYER_ID = "nav-route-line";
const ROUTE_SOURCE_ID = "nav-route";
const MARKERS_SOURCE_ID = "map-markers";
const USER_ACCURACY_SOURCE_ID = "user-accuracy";
const USER_ACCURACY_FILL_LAYER_ID = "user-accuracy-fill";
const USER_ACCURACY_LINE_LAYER_ID = "user-accuracy-line";

const INTERACTIVE_LAYER_IDS = [CLUSTER_LAYER_ID, UNCLUSTERED_HIT_LAYER_ID];
const PRODUCT_LAYERS = ["products"] as const;
const MAP_MARKERS_LIMIT = 300;
const PHOTO_PIN_MIN_ZOOM = 9.5;
/** Newest listing always uses the photo pin, even when zoomed out. */
const LATEST_PHOTO_PIN_COUNT = 1;
const MAP_LAYER_OPTIONS = [
  "default",
  "satellite",
  "standard",
  "openstreet",
  "light",
  "dark",
  "terrain",
  "outdoors",
] as const satisfies readonly MapBaseStyleId[];

/** Default matches avalkeshavarz-4 main map (`standard` = Mapbox streets). */
const mapLayerParser = parseAsStringEnum<MapBaseStyleId>([...MAP_LAYER_OPTIONS])
  .withDefault("openstreet")
  .withOptions({ history: "replace", shallow: true });

const markerKey = (item: Pick<MapMarkerItem, "kind" | "id">) =>
  `${item.kind}:${item.id}`;

const markerRecency = (item: MapMarkerItem) => {
  const raw = item.publishedAt ?? item.createdAt;
  if (!raw) return 0;
  const time = new Date(raw).getTime();
  return Number.isFinite(time) ? time : 0;
};

const readNumberProp = (
  feature: { properties?: Record<string, unknown> | null },
  key: string,
) => {
  const value = feature.properties?.[key];
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

export const MapPageView = () => {
  const goBack = useNavigateBack("/");
  const mapRef = useRef<MapRef>(null);
  const didFitBounds = useRef(false);

  const [baseStyle, setBaseStyle] = useQueryState("layer", mapLayerParser);
  const [selected, setSelected] = useState<MapMarkerItem | null>(null);
  const [userLocation, setUserLocation] = useState<UserGeoPosition | null>(
    null,
  );
  const userLocationRef = useRef<UserGeoPosition | null>(null);
  const stopWatchRef = useRef<(() => void) | null>(null);
  const [routeGeoJson, setRouteGeoJson] = useState<FeatureCollection | null>(
    null,
  );
  const [routeMeta, setRouteMeta] = useState<{
    distanceKm: number;
    durationMin: number;
  } | null>(null);
  const [routeTargetId, setRouteTargetId] = useState<number | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [cursor, setCursor] = useState<"grab" | "pointer">("grab");
  const [zoom, setZoom] = useState(IRAN_CENTER.zoom);
  const [visiblePinIds, setVisiblePinIds] = useState<number[]>([]);
  const [railCollapseSignal, setRailCollapseSignal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isError } = useMapMarkers(
    [...PRODUCT_LAYERS],
    MAP_MARKERS_LIMIT,
  );

  const allItems = data?.items ?? [];
  const searchTerm = useMemo(
    () =>
      searchQuery
        .trim()
        .toLowerCase()
        .replace(/\u064a/g, "\u06cc")
        .replace(/\u0643/g, "\u06a9"),
    [searchQuery],
  );

  const items = useMemo(() => {
    if (!searchTerm) return allItems;
    return allItems.filter((item) => {
      const haystack = [
        item.title,
        item.cityName,
        item.provinceName,
        item.locationLabel,
        item.address,
        item.district,
        item.processStatusLabel,
        item.weightLabel,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .replace(/\u064a/g, "\u06cc")
        .replace(/\u0643/g, "\u06a9");
      return haystack.includes(searchTerm);
    });
  }, [allItems, searchTerm]);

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

  const latestPins = useMemo(() => {
    return [...items]
      .sort((a, b) => markerRecency(b) - markerRecency(a) || b.id - a.id)
      .slice(0, LATEST_PHOTO_PIN_COUNT);
  }, [items]);

  const latestPinIds = useMemo(
    () => new Set(latestPins.map((item) => item.id)),
    [latestPins],
  );

  const geojson = useMemo(() => {
    // Keep newest pins out of clusters so they always show as photo markers.
    const clustered = items.filter((item) => !latestPinIds.has(item.id));
    return markersToGeoJson(clustered);
  }, [items, latestPinIds]);

  const visiblePins = useMemo(() => {
    const byId = new Map<number, MapMarkerItem>();

    for (const item of latestPins) {
      byId.set(item.id, item);
    }

    if (showPhotoPins) {
      for (const id of visiblePinIds) {
        const item = itemsById.get(id);
        if (item) byId.set(item.id, item);
      }
    }

    return [...byId.values()];
  }, [itemsById, latestPins, showPhotoPins, visiblePinIds]);

  const clearRoute = useCallback(() => {
    setRouteGeoJson(null);
    setRouteMeta(null);
    setRouteTargetId(null);
  }, []);

  const applyUserLocation = useCallback((next: UserGeoPosition) => {
    if (!shouldAcceptGeoUpdate(userLocationRef.current, next)) return false;
    userLocationRef.current = next;
    setUserLocation(next);
    return true;
  }, []);

  const startLocationWatch = useCallback(() => {
    if (stopWatchRef.current) return;
    stopWatchRef.current = watchUserPosition((next) => {
      applyUserLocation(next);
    });
  }, [applyUserLocation]);

  useEffect(() => {
    return () => {
      stopWatchRef.current?.();
      stopWatchRef.current = null;
    };
  }, []);

  const userAccuracyGeo = useMemo(() => {
    if (!userLocation) return null;
    return accuracyCircleGeoJson(
      userLocation.longitude,
      userLocation.latitude,
      userLocation.accuracy,
    );
  }, [userLocation]);

  const resolveUserLocation = useCallback(
    async (options?: { force?: boolean }) => {
      if (!options?.force && isFreshUserLocation(userLocationRef.current)) {
        return userLocationRef.current;
      }

      if (typeof navigator === "undefined" || !navigator.geolocation) {
        toast.error("موقعیت‌یابی در این دستگاه پشتیبانی نمی‌شود");
        return null;
      }

      try {
        const best = await acquireBestPosition();
        userLocationRef.current = best;
        setUserLocation(best);
        startLocationWatch();
        return best;
      } catch (error) {
        const reason = error instanceof Error ? error.message : "unavailable";
        if (reason === "denied") {
          toast.error("اجازه دسترسی به موقعیت مکانی لازم است");
        } else if (reason === "timeout") {
          toast.error("دریافت موقعیت طول کشید — دوباره تلاش کنید");
        } else {
          toast.error("موقعیت مکانی در دسترس نیست");
        }

        // Fall back to last known fix if we already had one.
        return userLocationRef.current;
      }
    },
    [startLocationWatch],
  );

  const goToMyLocation = useCallback(async () => {
    setIsLocating(true);
    try {
      const loc = await resolveUserLocation({ force: true });
      if (!loc || !mapRef.current) return;
      const zoomPad = loc.accuracy > 80 ? 14 : loc.accuracy > 40 ? 15 : 16;
      mapRef.current.easeTo({
        center: [loc.longitude, loc.latitude],
        zoom: Math.max(mapRef.current.getZoom(), zoomPad),
        duration: 900,
      });
    } finally {
      setIsLocating(false);
    }
  }, [resolveUserLocation]);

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

      const map = mapRef.current;
      if (!map) return;

      const longitude = Number(item.longitude);
      const latitude = Number(item.latitude);
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;

      map.stop();
      map.flyTo({
        center: [longitude, latitude],
        zoom: Math.max(map.getZoom(), 12.5),
        duration: 1400,
        essential: true,
        padding: { top: 110, bottom: 340, left: 48, right: 48 },
      });
    },
    [clearRoute],
  );

  const handleNavigate = useCallback(async () => {
    if (!selected) return;

    const destination = selected;
    setIsRouting(true);
    try {
      const origin = await resolveUserLocation();
      if (!origin) return;

      const route = await fetchDrivingRoute(origin, {
        latitude: destination.latitude,
        longitude: destination.longitude,
      });

      setRouteMeta({
        distanceKm: route.distanceKm,
        durationMin: route.durationMin,
      });
      setRouteGeoJson(route.geojson);
      setRouteTargetId(destination.id);
      setSelected(null);

      const map = mapRef.current;
      const geometry = route.geojson.features[0]?.geometry as
        | LineString
        | undefined;
      if (
        map &&
        geometry?.type === "LineString" &&
        geometry.coordinates.length > 1
      ) {
        const coords: Position[] = geometry.coordinates;
        const lngs = coords.map((c) => c[0]);
        const lats = coords.map((c) => c[1]);
        map.fitBounds(
          [
            [Math.min(...lngs), Math.min(...lats)],
            [Math.max(...lngs), Math.max(...lats)],
          ],
          {
            padding: { top: 120, bottom: 160, left: 56, right: 56 },
            duration: 1100,
            maxZoom: 14,
          },
        );
      }
    } catch {
      toast.error("مسیر پیدا نشد — می‌توانید از Google Maps استفاده کنید");
      setRouteGeoJson(null);
      setRouteMeta(null);
      setRouteTargetId(null);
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
        const source = map?.getSource(MARKERS_SOURCE_ID) as
          | GeoJSONSource
          | undefined;
        if (!map || !source) return;

        try {
          const nextZoom = await source.getClusterExpansionZoom(clusterId);
          const [longitude, latitude] = (feature.geometry as Point).coordinates;
          map.easeTo({
            center: [longitude, latitude],
            zoom: nextZoom,
            duration: 600,
          });
        } catch {
          /* ignore */
        }
        return;
      }

      if (feature.layer?.id === UNCLUSTERED_HIT_LAYER_ID) {
        const id = readNumberProp(feature, "id");
        const kind =
          (feature.properties?.kind as MapMarkerItem["kind"] | undefined) ??
          "product";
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

  useEffect(() => {
    if (!searchTerm || items.length === 0 || !mapRef.current) return;

    if (items.length === 1) {
      const item = items[0]!;
      mapRef.current.easeTo({
        center: [item.longitude, item.latitude],
        zoom: Math.max(mapRef.current.getZoom(), 12.5),
        duration: 800,
        padding: { top: 140, bottom: 220, left: 48, right: 48 },
      });
      return;
    }

    const lngs = items.map((item) => item.longitude);
    const lats = items.map((item) => item.latitude);
    mapRef.current.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      {
        padding: { top: 140, bottom: 200, left: 56, right: 56 },
        duration: 900,
        maxZoom: 13,
      },
    );
  }, [items, searchTerm]);

  return (
    <div className="map-experience fixed inset-0 z-[200] overflow-hidden bg-background">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes mapPinPulse {
          0% { transform: translate(-50%, -50%) scale(0.65); opacity: 0.55; }
          70% { transform: translate(-50%, -50%) scale(1.45); opacity: 0; }
          100% { transform: translate(-50%, -50%) scale(1.45); opacity: 0; }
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
        minZoom={IRAN_MIN_ZOOM}
        maxZoom={IRAN_MAX_ZOOM}
        maxBounds={IRAN_BOUNDS}
        renderWorldCopies={false}
        onMouseEnter={() => setCursor("pointer")}
        onMouseLeave={() => setCursor("grab")}
        onClick={handleMapClick}
        onMoveStart={(event) => {
          // Collapse the product rail while exploring the map (pan/zoom).
          if (event.originalEvent) {
            setRailCollapseSignal((value) => value + 1);
          }
        }}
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
              "circle-color": MAP_PRIMARY_SOFT,
              "circle-radius": [
                "step",
                ["get", "point_count"],
                34,
                8,
                44,
                20,
                56,
              ],
              "circle-opacity": 0.2,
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
                MAP_PRIMARY_SOFT,
                8,
                MAP_PRIMARY,
                20,
                MAP_PRIMARY_DEEP,
              ],
              "circle-radius": [
                "step",
                ["get", "point_count"],
                22,
                8,
                28,
                20,
                36,
              ],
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
            paint={{ "text-color": MAP_ON_PRIMARY }}
          />
          <Layer
            id={UNCLUSTERED_HIT_LAYER_ID}
            type="circle"
            filter={["!", ["has", "point_count"]]}
            paint={{
              "circle-radius": showPhotoPins ? 18 : 9,
              "circle-color": showPhotoPins ? MAP_PRIMARY_DEEP : MAP_PRIMARY,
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
            offset={[0, 0]}
            style={{
              zIndex:
                selected?.id === item.id || routeTargetId === item.id
                  ? 30
                  : latestPinIds.has(item.id)
                    ? 18
                    : 10,
            }}
          >
            <MapPhotoPin
              item={item}
              selected={selected?.id === item.id || routeTargetId === item.id}
              onClick={() => focusItem(item)}
            />
          </Marker>
        ))}

        {userLocation ? (
          <>
            {userAccuracyGeo ? (
              <Source
                id={USER_ACCURACY_SOURCE_ID}
                type="geojson"
                data={userAccuracyGeo}
              >
                <Layer
                  id={USER_ACCURACY_FILL_LAYER_ID}
                  type="fill"
                  paint={{
                    "fill-color": MAP_SECONDARY,
                    "fill-opacity": 0.14,
                  }}
                />
                <Layer
                  id={USER_ACCURACY_LINE_LAYER_ID}
                  type="line"
                  paint={{
                    "line-color": MAP_SECONDARY,
                    "line-width": 1.5,
                    "line-opacity": 0.45,
                  }}
                />
              </Source>
            ) : null}
            <Marker
              longitude={userLocation.longitude}
              latitude={userLocation.latitude}
              anchor="center"
              style={{ zIndex: 30 }}
            >
              <span className="relative flex size-4 items-center justify-center">
                <span className="absolute size-8 animate-ping rounded-full bg-secondary/35" />
                <span className="relative size-3.5 rounded-full border-2 border-white bg-secondary shadow-lg" />
              </span>
            </Marker>
          </>
        ) : null}

        {routeGeoJson ? (
          <Source id={ROUTE_SOURCE_ID} type="geojson" data={routeGeoJson}>
            <Layer
              id={ROUTE_GLOW_LAYER_ID}
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": MAP_SECONDARY,
                "line-width": 14,
                "line-opacity": 0.28,
                "line-blur": 1.4,
              }}
            />
            <Layer
              id={ROUTE_LAYER_ID}
              type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{
                "line-color": MAP_PRIMARY,
                "line-width": 5.5,
                "line-opacity": 0.95,
              }}
            />
          </Source>
        ) : null}
      </MapGL>

      <div className="map-aurora pointer-events-none absolute -left-24 top-10 z-10 h-72 w-72 rounded-full bg-primary/20 blur-[90px]" />
      <div
        className="map-aurora pointer-events-none absolute -right-16 top-40 z-10 h-64 w-64 rounded-full bg-secondary/15 blur-[80px]"
        style={{ animationDelay: "2s" }}
      />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="pointer-events-auto flex w-full max-w-md items-start gap-2"
        >
          <button
            type="button"
            onClick={goBack}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-[1.35rem] border border-border/70 bg-background/95 text-foreground shadow-md backdrop-blur-md transition hover:bg-background"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>

          <MapSearchBar
            items={allItems}
            query={searchQuery}
            onQueryChange={setSearchQuery}
            onSelect={(item) => {
              setSearchQuery(item.title);
              focusItem(item);
            }}
          />
        </motion.div>
      </header>

      <motion.div
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.1 }}
        className="absolute right-3 top-[max(7.25rem,calc(env(safe-area-inset-top)+6.25rem))] z-20 flex flex-col items-end gap-2"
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
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-primary/40 bg-primary text-primary-foreground shadow-xl shadow-primary/25 transition hover:bg-primary/90 disabled:opacity-70"
          aria-label="موقعیت من"
        >
          <LocateFixed
            className={`size-5 ${isLocating ? "animate-pulse" : ""}`}
          />
        </button>
      </motion.div>

      {isLoading ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#020806]/35 backdrop-blur-[2px]">
          <div className="rounded-[1.5rem] border border-white/15 bg-black/50 px-5 py-4 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto mb-2 size-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
            <p className="text-sm font-bold text-white">
              در حال آماده‌سازی نقشه…
            </p>
          </div>
        </div>
      ) : null}

      {!isLoading && !isError && allItems.length === 0 ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-6">
          <div className="max-w-sm rounded-[1.7rem] border border-white/15 bg-black/55 px-5 py-6 text-center shadow-2xl backdrop-blur-2xl">
            <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-primary/25 to-secondary/15 text-primary">
              <Wheat className="size-7" />
            </div>
            <p className="text-base font-black text-white">
              هنوز محصولی روی نقشه نیست
            </p>
            <p className="mt-2 text-xs leading-6 text-white/55">
              با ثبت موقعیت روی محصول، اینجا به‌صورت خوشه و پین عکسی دیده
              می‌شود.
            </p>
          </div>
        </div>
      ) : null}

      {!isLoading && !isError && allItems.length > 0 && searchTerm && items.length === 0 ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-6">
          <div className="max-w-sm rounded-[1.7rem] border border-white/15 bg-black/55 px-5 py-5 text-center shadow-2xl backdrop-blur-2xl">
            <p className="text-sm font-black text-white">نتیجه‌ای روی نقشه پیدا نشد</p>
            <p className="mt-2 text-xs leading-6 text-white/55">
              جستجو فقط بین نقاط فعلی نقشه انجام می‌شود.
            </p>
          </div>
        </div>
      ) : null}

      <MapProductRail
        items={items}
        selectedId={selected?.id ?? null}
        onSelect={focusItem}
        hidden={Boolean(selected) || Boolean(routeMeta) || items.length === 0}
        collapseSignal={railCollapseSignal}
      />

      {routeMeta && !selected ? (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-[max(0.85rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 px-3">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-white/15 bg-black/70 px-4 py-3 shadow-2xl backdrop-blur-2xl">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Route className="size-5" />
              </span>
              <div className="min-w-0 flex-1 text-right">
                <p className="text-sm font-black text-white">مسیر فعال</p>
                <p className="truncate text-xs text-white/65 tabular-nums">
                  {routeMeta.distanceKm.toFixed(1)} کیلومتر ·{" "}
                  {Math.max(1, Math.round(routeMeta.durationMin))} دقیقه
                </p>
              </div>
              <button
                type="button"
                onClick={clearRoute}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/15"
                aria-label="بستن مسیر"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}

      <MapMarkerSheet
        item={selected}
        userLocation={userLocation}
        routeMeta={null}
        isRouting={isRouting}
        onClose={() => {
          setSelected(null);
        }}
        onNavigate={() => void handleNavigate()}
        onClearRoute={clearRoute}
      />
    </div>
  );
};
