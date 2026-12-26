"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import MapGL, {
  Layer,
  Marker,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import type { FilterSpecification, GeoJSONSource } from "maplibre-gl";
import type { Feature, FeatureCollection, Point } from "geojson";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  Headset,
  Home,
  List,
  Loader2,
  LocateFixed,
  MapPin,
  MapPinOff,
  UserRound,
  X,
} from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";

import { Button } from "@/components/ui/button";
import { useServiceMarkers } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  serviceListPath,
  serviceProviderPublicPath,
  serviceRequestPath,
} from "@/features/service-providers/service-providers.routes";
import { ServiceRequestLockBanner } from "@/features/service-providers/components/service-request-lock-banner.view";
import {
  SERVICE_PRESENCE_STATUS_LABELS,
  SERVICE_PRICING_BASIS_LABELS,
  resolveServicePrice,
  type ServiceMarker,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import {
  acquireBestPosition,
  type UserGeoPosition,
} from "@/features/map/map-geolocation";
import {
  DEFAULT_MAP_STYLE,
  IRAN_CENTER,
  MAP_ON_PRIMARY,
  MAP_PRIMARY,
  MAP_PRIMARY_DEEP,
  MAP_PRIMARY_SOFT,
} from "@/features/map/map.utils";
import { profileInitials, resolveStorageUrl } from "@/features/profile/profile.utils";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

/** Below this zoom, unclustered pins stay icon-only (no name labels). */
const DETAIL_LABEL_MIN_ZOOM = 9.5;

/**
 * Stop clustering earlier so individual pins expand at outer (zoomed-out) levels.
 * Lower max zoom → points leave numbered bubbles sooner while still zoomed out.
 */
const CLUSTER_MAX_ZOOM = 10;
const CLUSTER_RADIUS = 42;

/** Zoom past clusterMaxZoom so the selected pin is never inside a numbered cluster. */
const PIN_FOCUS_ZOOM = CLUSTER_MAX_ZOOM + 0.5;

/** Only paint numbered clusters when 2+ providers overlap. Singles stay unclustered → icon. */
const CLUSTER_FILTER: FilterSpecification = [
  "all",
  ["has", "point_count"],
  [">=", ["get", "point_count"], 2],
];

const CLUSTER_LAYER_ID = "service-map-clusters";
const CLUSTER_GLOW_LAYER_ID = "service-map-clusters-glow";
const CLUSTER_COUNT_LAYER_ID = "service-map-cluster-count";
const UNCLUSTERED_HIT_LAYER_ID = "service-map-unclustered-hit";
const MARKERS_SOURCE_ID = "service-map-markers";
const INTERACTIVE_LAYER_IDS = [CLUSTER_LAYER_ID, UNCLUSTERED_HIT_LAYER_ID];

const readNumberProp = (
  feature: { properties?: Record<string, unknown> | null },
  key: string,
) => {
  const value = feature.properties?.[key];
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

const toCoord = (value: string | number | null | undefined) => {
  if (value == null || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

type VisibleMapPin = {
  id: number;
  latitude: number;
  longitude: number;
};

const serviceMarkersToGeoJson = (
  items: ServiceMarker[],
): FeatureCollection<Point> => ({
  type: "FeatureCollection",
  features: items.flatMap((item) => {
    const latitude = toCoord(item.latitude);
    const longitude = toCoord(item.longitude);
    if (latitude == null || longitude == null) return [];
    return [
      {
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [longitude, latitude],
        },
        properties: {
          id: item.id,
          serviceProfileId: item.serviceProfileId ?? null,
          title: item.title,
          cityName: item.cityName ?? null,
        },
      },
    ];
  }),
});

const formatPriceAmount = (value?: string | number | null): string | null => {
  if (value == null || value === "") return null;
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num) || num <= 0) return null;
  return formatCurrency(num);
};

const markerDisplayName = (marker: ServiceMarker) =>
  marker.name?.trim() ||
  marker.businessName?.trim() ||
  marker.business?.name?.trim() ||
  marker.title;

const isMarkerBusy = (marker: ServiceMarker, isLive: boolean) =>
  isLive &&
  (marker.status === "BUSY" ||
    (marker.status !== "AVAILABLE" && marker.isAvailable === false));

const mapStatusChip = (marker: ServiceMarker, isLive: boolean, busy: boolean) => {
  if (!isLive) return null;
  if (busy) return "در حال کار";
  if (marker.status === "AVAILABLE" || marker.isAvailable !== false) {
    return "آماده خدمت";
  }
  return SERVICE_PRESENCE_STATUS_LABELS.OFFLINE;
};

const markerTiltClass = (id: number) => {
  const tilt = id % 3;
  if (tilt === 1) return "-rotate-12";
  if (tilt === 2) return "rotate-12";
  return "";
};

type ServiceMapPageViewProps = {
  category: ServiceCategoryPhase0;
};

type MapMode = "browse" | "pickFarm";

type PendingRequestTarget = {
  serviceProfileId: number;
  name: string;
  avatarUrl?: string | null;
};

/**
 * Browse: all provider pins stay clickable.
 * Request: for LIVE categories, enter Snapp-style farm pick on the same map,
 * then continue to the request form with lat/lng prefilled.
 * Pin-card request always locks to that service provider (DIRECT).
 */
export const ServiceMapPageView = ({ category }: ServiceMapPageViewProps) => {
  const router = useRouter();
  const config = SERVICE_CATEGORY_CONFIG[category];
  const mapRef = useRef<MapRef>(null);
  const [focusParam] = useQueryState("focus", parseAsInteger);
  const [lockRequestParam] = useQueryState("lockRequest", parseAsString);
  const [providerNameParam] = useQueryState("providerName", parseAsString);
  const focusId = focusParam && focusParam > 0 ? focusParam : null;
  const requestsEnabled = config.farmerRequestsEnabled;
  const lockRequest =
    requestsEnabled &&
    (lockRequestParam === "1" || lockRequestParam === "true");
  const [mode, setMode] = useState<MapMode>("browse");
  const [pendingTarget, setPendingTarget] = useState<PendingRequestTarget | null>(
    null,
  );
  const [mapMoving, setMapMoving] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<UserGeoPosition | null>(null);
  const [selected, setSelected] = useState<ServiceMarker | null>(null);
  const [locating, setLocating] = useState(false);
  const [mapZoom, setMapZoom] = useState(IRAN_CENTER.zoom);
  const [visiblePinsOnMap, setVisiblePinsOnMap] = useState<VisibleMapPin[]>([]);
  const [cursor, setCursor] = useState<"grab" | "pointer">("grab");
  const [mapAnimating, setMapAnimating] = useState(false);
  const focusHandled = useRef(false);
  const lockRequestHandled = useRef(false);
  const visiblePinsFrozenRef = useRef(false);

  const listHref = serviceListPath(category);
  const isLive = config.locationPolicy === "LIVE";
  /** Drone/combine need farm pin before the form; lab goes straight to form. */
  const needsFarmPick = isLive;
  const isPickingFarm = mode === "pickFarm";
  const listPillLabel = `لیست ارائه‌دهندگان خدمات ${config.shortLabelFa}`;
  const showDetailLabels = mapZoom >= DETAIL_LABEL_MIN_ZOOM;
  /** Hide numbered cluster bubbles while a pin card is open or the map is animating. */
  const showClusterLayers = !selected && !mapAnimating;

  const markersQuery = useServiceMarkers(category, { limit: 1000 });
  const markers = useMemo(
    () => markersQuery.data?.markers ?? [],
    [markersQuery.data?.markers],
  );
  const markersById = useMemo(() => {
    const lookup = new Map<number, ServiceMarker>();
    for (const marker of markers) lookup.set(marker.id, marker);
    return lookup;
  }, [markers]);
  const geojson = useMemo(() => serviceMarkersToGeoJson(markers), [markers]);
  const visiblePins = useMemo(() => {
    const byId = new Map<number, VisibleMapPin & { marker: ServiceMarker }>();
    for (const pin of visiblePinsOnMap) {
      const marker = markersById.get(pin.id);
      if (!marker) continue;
      byId.set(pin.id, { ...pin, marker });
    }
    if (selected) {
      const lat = toCoord(selected.latitude);
      const lng = toCoord(selected.longitude);
      if (lat != null && lng != null && !byId.has(selected.id)) {
        byId.set(selected.id, {
          id: selected.id,
          latitude: lat,
          longitude: lng,
          marker: selected,
        });
      }
    }
    return [...byId.values()];
  }, [markersById, selected, visiblePinsOnMap]);
  const isLoadingMarkers = markersQuery.isLoading;
  const isEmpty = !isLoadingMarkers && markers.length === 0;

  const syncVisiblePins = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (visiblePinsFrozenRef.current) return;

    setMapZoom(map.getZoom());

    try {
      const mapInstance = map.getMap();
      // Prefer rendered features (matches screen). During flyTo, tile cache from
      // querySourceFeatures can briefly place drone icons on cluster bubbles.
      let features: Feature[] = mapInstance.queryRenderedFeatures(undefined, {
        layers: [UNCLUSTERED_HIT_LAYER_ID],
      });
      if (features.length === 0 && !visiblePinsFrozenRef.current) {
        features = mapInstance.querySourceFeatures(MARKERS_SOURCE_ID, {
          filter: ["!", ["has", "point_count"]],
        }) as Feature[];
      }
      const pins = new Map<number, VisibleMapPin>();
      for (const feature of features) {
        const id = readNumberProp(feature, "id");
        if (id == null || pins.has(id)) continue;
        const geometry = feature.geometry as Point;
        if (geometry.type !== "Point") continue;
        const [longitude, latitude] = geometry.coordinates;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
        pins.set(id, { id, latitude, longitude });
      }
      setVisiblePinsOnMap([...pins.values()]);
    } catch {
      /* keep last known pins — never fall back to all markers (overlaps clusters). */
    }
  }, []);

  const focusMarkerOnMap = useCallback((marker: ServiceMarker) => {
    const map = mapRef.current;
    if (!map) return;

    const longitude = toCoord(marker.longitude);
    const latitude = toCoord(marker.latitude);
    if (longitude == null || latitude == null) return;

    visiblePinsFrozenRef.current = true;
    setMapAnimating(true);

    map.stop();
    map.flyTo({
      center: [longitude, latitude],
      zoom: Math.max(map.getZoom(), PIN_FOCUS_ZOOM),
      duration: 500,
      essential: true,
    });
  }, []);

  const handleMapClick = useCallback(
    async (event: MapLayerMouseEvent) => {
      if (isPickingFarm) return;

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
        if (id == null) return;
        const marker = markersById.get(id);
        if (!marker) return;
        setSelected(marker);
        focusMarkerOnMap(marker);
      }
    },
    [focusMarkerOnMap, isPickingFarm, markersById],
  );

  useEffect(() => {
    if (!focusId || focusHandled.current || !markers.length) return;
    if (isPickingFarm || lockRequest) return;
    const target = markers.find(
      (marker) =>
        marker.serviceProfileId === focusId ||
        marker.id === focusId ||
        marker.businessId === focusId,
    );
    if (!target) return;
    focusHandled.current = true;
    setSelected(target);
    focusMarkerOnMap(target);
  }, [focusId, focusMarkerOnMap, isPickingFarm, lockRequest, markers]);

  const locateMe = async () => {
    setLocating(true);
    try {
      const position = await acquireBestPosition();
      setGpsLocation(position);
      mapRef.current?.flyTo({
        center: [position.longitude, position.latitude],
        zoom: Math.max(mapRef.current.getZoom(), 11),
        duration: 800,
      });
    } finally {
      setLocating(false);
    }
  };

  const detailHref = (marker: ServiceMarker) => {
    const slug = (marker.slug ?? marker.business?.slug)?.trim();
    if (slug) return serviceProviderPublicPath(slug);
    return listHref;
  };

  const selectMarker = (marker: ServiceMarker) => {
    if (isPickingFarm) return;
    setSelected(marker);
    focusMarkerOnMap(marker);
  };

  const startRequest = (target?: PendingRequestTarget | null) => {
    if (!requestsEnabled) return;
    const locked =
      target != null && target.serviceProfileId > 0 ? target : null;

    if (!needsFarmPick) {
      router.push(
        serviceRequestPath(category, {
          targetServiceProfileId: locked?.serviceProfileId ?? null,
          providerName: locked?.name ?? null,
        }),
      );
      return;
    }

    setPendingTarget(locked);
    setSelected(null);
    setMode("pickFarm");
  };

  const cancelFarmPick = () => {
    setMode("browse");
    setPendingTarget(null);
    setMapMoving(false);
  };

  const confirmFarmAndContinue = () => {
    const map = mapRef.current?.getMap();
    const center = map?.getCenter();
    if (!center || !Number.isFinite(center.lat) || !Number.isFinite(center.lng)) {
      return;
    }
    router.push(
      serviceRequestPath(category, {
        targetServiceProfileId: pendingTarget?.serviceProfileId ?? null,
        providerName: pendingTarget?.name ?? null,
        latitude: center.lat,
        longitude: center.lng,
      }),
    );
  };

  const lockTargetFromMarker = (marker: ServiceMarker): PendingRequestTarget | null => {
    const serviceProfileId =
      marker.serviceProfileId ?? marker.businessId ?? marker.id;
    if (serviceProfileId == null || serviceProfileId <= 0) return null;
    return {
      serviceProfileId,
      name: markerDisplayName(marker),
      avatarUrl: resolveStorageUrl(
        marker.logoUrl ?? marker.coverUrl ?? marker.business?.logoUrl,
      ),
    };
  };

  useEffect(() => {
    if (!lockRequest || !focusId || lockRequestHandled.current || !markers.length) {
      return;
    }
    if (isPickingFarm) return;
    const target = markers.find(
      (marker) =>
        marker.serviceProfileId === focusId ||
        marker.id === focusId ||
        marker.businessId === focusId,
    );
    if (!target) return;
    lockRequestHandled.current = true;
    focusHandled.current = true;
    const locked = lockTargetFromMarker(target);
    if (!locked) return;
    const nameFromUrl = providerNameParam?.trim();
    const pending = nameFromUrl ? { ...locked, name: nameFromUrl } : locked;
    if (!needsFarmPick) {
      router.push(
        serviceRequestPath(category, {
          targetServiceProfileId: pending.serviceProfileId,
          providerName: pending.name,
        }),
      );
      return;
    }
    setPendingTarget(pending);
    setSelected(null);
    setMode("pickFarm");
  }, [
    category,
    focusId,
    isPickingFarm,
    lockRequest,
    markers,
    needsFarmPick,
    providerNameParam,
    router,
  ]);

  return (
    <div
      className="relative h-dvh w-full overflow-hidden bg-[#EBF2E8]"
      dir="rtl"
    >
      <MapGL
        ref={mapRef}
        initialViewState={IRAN_CENTER}
        mapStyle={DEFAULT_MAP_STYLE}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
        interactiveLayerIds={isPickingFarm || selected ? [] : INTERACTIVE_LAYER_IDS}
        cursor={isPickingFarm ? "grab" : cursor}
        onMouseEnter={() => {
          if (!isPickingFarm) setCursor("pointer");
        }}
        onMouseLeave={() => setCursor("grab")}
        onLoad={syncVisiblePins}
        onMoveStart={() => {
          if (isPickingFarm) {
            setMapMoving(true);
            return;
          }
          if (!visiblePinsFrozenRef.current) setMapAnimating(true);
        }}
        onMoveEnd={() => {
          setMapMoving(false);
          if (visiblePinsFrozenRef.current) {
            visiblePinsFrozenRef.current = false;
            setMapAnimating(false);
          }
          syncVisiblePins();
        }}
        onIdle={() => {
          setMapAnimating(false);
          visiblePinsFrozenRef.current = false;
          syncVisiblePins();
        }}
        onClick={handleMapClick}
      >
        <Source
          id={MARKERS_SOURCE_ID}
          type="geojson"
          data={geojson}
          cluster
          clusterMaxZoom={CLUSTER_MAX_ZOOM}
          clusterRadius={CLUSTER_RADIUS}
          clusterMinPoints={2}
        >
          <Layer
            id={CLUSTER_GLOW_LAYER_ID}
            type="circle"
            filter={showClusterLayers ? CLUSTER_FILTER : ["literal", false]}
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
            filter={showClusterLayers ? CLUSTER_FILTER : ["literal", false]}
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
            filter={showClusterLayers ? CLUSTER_FILTER : ["literal", false]}
            layout={{
              "text-field": ["get", "point_count_abbreviated"],
              "text-size": 14,
              "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
            }}
            paint={{ "text-color": MAP_ON_PRIMARY }}
          />
          {/* Invisible hit targets only — unclustered points always use category icons. */}
          <Layer
            id={UNCLUSTERED_HIT_LAYER_ID}
            type="circle"
            filter={["!", ["has", "point_count"]]}
            paint={{
              "circle-radius": 22,
              "circle-color": MAP_PRIMARY_DEEP,
              "circle-opacity": 0,
              "circle-stroke-width": 0,
            }}
          />
        </Source>

        {gpsLocation ? (
          <Marker
            longitude={gpsLocation.longitude}
            latitude={gpsLocation.latitude}
            anchor="center"
          >
            <span className="relative flex size-3.5" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-sky-400/50" />
              <span className="relative size-3.5 rounded-full border-2 border-white bg-sky-500 shadow" />
            </span>
          </Marker>
        ) : null}

        {visiblePins.map(({ id, latitude, longitude, marker }) => {
          const isSelected = !isPickingFarm && selected?.id === id;
          const busy = isMarkerBusy(marker, isLive);
          const emphasize = isSelected || busy;
          return (
            <Marker
              key={id}
              longitude={longitude}
              latitude={latitude}
              anchor="bottom"
              style={isPickingFarm ? { pointerEvents: "none" } : undefined}
              onClick={(event) => {
                event.originalEvent.stopPropagation();
                event.originalEvent.preventDefault();
                selectMarker(marker);
              }}
            >
              <ServiceMapMarker
                name={markerDisplayName(marker)}
                statusLabel={mapStatusChip(marker, isLive, busy)}
                mapIconSrc={config.mapIconSrc}
                emphasize={emphasize}
                busy={busy}
                compact={isPickingFarm || (!showDetailLabels && !emphasize)}
                tiltClass={markerTiltClass(id)}
              />
            </Marker>
          );
        })}
      </MapGL>

      {/* Snapp-style fixed center pin — only while choosing farm for a request */}
      {isPickingFarm ? (
        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
          <div
            className={cn(
              "absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center transition-transform duration-150 ease-out",
              mapMoving && "-translate-y-[calc(100%+10px)]",
            )}
          >
            <FarmCenterPin lifting={mapMoving} />
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto mx-auto flex w-full max-w-md items-center justify-between gap-2 px-4">
          {isPickingFarm ? (
            <button
              type="button"
              onClick={cancelFarmPick}
              aria-label="بازگشت"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111c2d] shadow-md transition active:scale-95 hover:text-[#006b2c]"
            >
              <ChevronLeft className="size-5 rotate-180" strokeWidth={2} />
            </button>
          ) : (
            <Link
              href="/"
              aria-label="خانه"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111c2d] shadow-md transition active:scale-95 hover:text-[#006b2c]"
            >
              <Home className="size-5" strokeWidth={2} />
            </Link>
          )}

          <div className="flex h-11 max-w-[240px] flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-[#111c2d] shadow-md">
            {isPickingFarm ? (
              <span className="truncate text-xs font-bold sm:text-sm">
                انتخاب موقعیت مزرعه
              </span>
            ) : (
              <Link
                href={listHref}
                className="flex min-w-0 items-center justify-center gap-2 hover:text-[#006b2c]"
              >
                <List
                  className="size-5 shrink-0 text-[#006b2c]"
                  strokeWidth={2.25}
                />
                <span className="truncate text-xs font-bold sm:text-sm">
                  {listPillLabel}
                </span>
              </Link>
            )}
          </div>

          <Link
            href="/support/tickets"
            aria-label="پشتیبانی"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111c2d] shadow-md transition active:scale-95 hover:text-[#006b2c]"
          >
            <Headset className="size-[1.35rem]" strokeWidth={2} />
          </Link>
        </div>

        <div className="pointer-events-auto mx-auto flex w-full max-w-md justify-end px-4 pt-3">
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            aria-label="موقعیت من"
            className="flex size-11 items-center justify-center rounded-full bg-white text-[#006b2c] shadow-md transition active:scale-95 hover:bg-slate-50 disabled:opacity-70"
          >
            {locating ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <LocateFixed className="size-5" strokeWidth={2.25} />
            )}
          </button>
        </div>

        {!isPickingFarm && (isLoadingMarkers || isEmpty) ? (
          <div className="pointer-events-none mx-auto mt-2 flex w-full max-w-md justify-center px-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-[#3e4a3d] shadow-md backdrop-blur">
              {isLoadingMarkers ? (
                <>
                  <Loader2 className="size-3.5 animate-spin text-[#006b2c]" />
                  در حال بارگذاری...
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

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-[#EBF2E8]/90 via-[#EBF2E8]/40 to-transparent" />
        <div className="pointer-events-auto relative mx-auto w-full max-w-md px-4">
          {isPickingFarm && requestsEnabled ? (
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl">
              {pendingTarget ? (
                <ServiceRequestLockBanner
                  compact
                  providerName={pendingTarget.name}
                  avatarUrl={pendingTarget.avatarUrl}
                />
              ) : (
                <p className="px-1 text-center text-[12px] font-medium leading-5 text-[#3e4a3d]">
                  نقشه را جابه‌جا کنید تا پین روی مزرعه قرار بگیرد
                </p>
              )}
              {pendingTarget ? (
                <p className="px-1 text-center text-[11px] leading-5 text-[#6e7b6c]">
                  حالا پین را روی مزرعه بگذارید؛ درخواست فقط برای همین نفر ثبت می‌شود
                </p>
              ) : null}
              <Button
                type="button"
                onClick={confirmFarmAndContinue}
                className="h-12 w-full gap-2 rounded-full bg-[#006b2c] text-sm font-bold text-white shadow-md hover:bg-[#00873a] sm:text-base"
              >
                <CheckCircle2 className="size-5" />
                تأیید و ادامه درخواست
              </Button>
            </div>
          ) : selected ? (
            <MapProviderCard
              marker={selected}
              category={category}
              isLive={isLive}
              profileHref={detailHref(selected)}
              onRequest={
                requestsEnabled
                  ? () => {
                      const locked = lockTargetFromMarker(selected);
                      if (!locked) return;
                      startRequest(locked);
                    }
                  : undefined
              }
              onClose={() => {
                setSelected(null);
                syncVisiblePins();
              }}
            />
          ) : requestsEnabled ? (
            <Button
              type="button"
              onClick={() => startRequest(null)}
              className="h-12 w-full gap-2 rounded-full bg-[#006b2c] text-sm font-bold text-white shadow-md hover:bg-[#00873a] sm:text-base"
            >
              <CheckCircle2 className="size-5" />
              {category === "GREENHOUSE"
                ? "ثبت درخواست"
                : `ثبت درخواست خدمت ${config.shortLabelFa}`}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const FarmCenterPin = ({ lifting = false }: { lifting?: boolean }) => (
  <div className="flex flex-col items-center">
    <div className="mb-1.5 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-[#006b2c] px-3 py-1 text-xs font-bold text-white shadow-lg">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#7ffc97] opacity-75" />
        <span className="relative size-1.5 rounded-full bg-[#7ffc97]" />
      </span>
      <span>محل مزرعه</span>
    </div>
    <div className="relative flex flex-col items-center drop-shadow-xl">
      <div className="flex size-10 items-center justify-center rounded-full bg-[#006b2c] text-white shadow-lg ring-4 ring-white">
        <MapPin className="size-5 fill-white" strokeWidth={0} />
      </div>
      <div className="-mt-0.5 size-0 border-x-[5px] border-t-[8px] border-x-transparent border-t-[#006b2c]" />
    </div>
    <div
      className={cn(
        "mt-0.5 h-1.5 w-4 rounded-full bg-black/25 blur-[1.5px] transition-opacity",
        lifting ? "opacity-40" : "opacity-100",
      )}
    />
  </div>
);

const ServiceMapMarker = ({
  name,
  statusLabel,
  mapIconSrc,
  emphasize,
  busy,
  compact = false,
  tiltClass,
}: {
  name: string;
  statusLabel: string | null;
  mapIconSrc: string;
  emphasize: boolean;
  busy: boolean;
  compact?: boolean;
  tiltClass: string;
}) => {
  const labelText = statusLabel ? `${name} (${statusLabel})` : name;
  const showLabel = !compact || emphasize;

  return (
    <div
      className={cn(
        // Bottom of this stack is the geo point (MapLibre Marker anchor="bottom").
        "group relative flex cursor-pointer flex-col items-center",
        emphasize ? "z-20" : "z-10",
      )}
    >
      {showLabel ? (
        <div
          className={cn(
            "mb-1 flex max-w-[11.5rem] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-md transition-transform group-hover:scale-105",
            emphasize
              ? "border-white/10 bg-[#16221c] px-3 py-1 text-xs font-bold text-white shadow-lg"
              : "border-slate-100 bg-white/95 text-[#111c2d]",
          )}
        >
          <span
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              emphasize
                ? busy
                  ? "size-2 animate-pulse bg-[#62df7d]"
                  : "size-2 bg-[#62df7d]"
                : "bg-[#2f6a45]",
            )}
          />
          <span className="truncate">{labelText}</span>
        </div>
      ) : null}

      <div
        className={cn(
          "relative flex items-center justify-center",
          emphasize ? "size-24" : compact ? "size-12" : "size-16",
        )}
      >
        {emphasize ? (
          <>
            <div className="absolute size-24 animate-ping rounded-full bg-[#006b2c]/20 opacity-60" />
            <div className="absolute size-20 rounded-full border border-[#006b2c]/40 bg-[#006b2c]/10" />
          </>
        ) : null}
        <div
          className={cn(
            "relative z-10 flex items-center justify-center drop-shadow-xl transition-transform group-hover:scale-110",
            emphasize
              ? "size-20"
              : cn(compact ? "size-12" : "size-16", "drop-shadow-md", tiltClass),
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- map marker asset from /public */}
          <img
            src={mapIconSrc}
            alt=""
            className={cn(
              "pointer-events-none size-full select-none object-contain drop-shadow-sm",
              !emphasize && "opacity-95",
            )}
            draggable={false}
          />
        </div>
      </div>
      <div
        className={cn(
          "rounded-full bg-black/25",
          emphasize
            ? "-mt-1 h-2 w-8 blur-[2px]"
            : compact
              ? "h-1 w-4 blur-[1px]"
              : "h-1.5 w-6 blur-[1.5px]",
        )}
      />
    </div>
  );
};

const MapProviderCard = ({
  marker,
  category,
  isLive,
  profileHref,
  onRequest,
  onClose,
}: {
  marker: ServiceMarker;
  category: ServiceCategoryPhase0;
  isLive: boolean;
  profileHref: string;
  onRequest?: () => void;
  onClose: () => void;
}) => {
  const config = SERVICE_CATEGORY_CONFIG[category];
  const title = markerDisplayName(marker);
  const avatarUrl = resolveStorageUrl(
    marker.logoUrl ?? marker.coverUrl ?? marker.business?.logoUrl,
  );
  const priceAmount = formatPriceAmount(resolveServicePrice(marker));
  const priceBasis =
    marker.pricingBasis &&
    (SERVICE_PRICING_BASIS_LABELS[
      marker.pricingBasis as ServicePricingBasis
    ] ??
      marker.pricingBasis);
  const busy = isMarkerBusy(marker, isLive);
  const statusLabel = isLive
    ? busy
      ? SERVICE_PRESENCE_STATUS_LABELS.BUSY
      : SERVICE_PRESENCE_STATUS_LABELS.AVAILABLE
    : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
      <div className="flex items-start gap-3 p-3.5 pb-3">
        <Link
          href={profileHref}
          className="relative size-[4.25rem] shrink-0 overflow-hidden rounded-2xl bg-[#f4f4f0] ring-1 ring-[#e5eae6]"
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="68px"
            />
          ) : (
            <span className="flex size-full items-center justify-center bg-[#006b2c]/10 text-[#006b2c]">
              <span className="text-[15px] font-black">
                {profileInitials({ firstName: title })}
              </span>
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1 pe-1">
              <Link href={profileHref} className="flex min-w-0 items-center gap-1">
                <h2 className="line-clamp-1 text-[15px] font-bold leading-6 text-[#111c2d]">
                  {title}
                </h2>
                <BadgeCheck
                  className="size-4 shrink-0 text-primary"
                  aria-label="تأیید شده"
                />
              </Link>

              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#3e4a3d]">
                {marker.cityName ? (
                  <span className="inline-flex min-w-0 items-center gap-0.5">
                    <MapPin className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{marker.cityName}</span>
                  </span>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {statusLabel ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      busy
                        ? "bg-amber-50 text-amber-800"
                        : "bg-[#b2f1c2]/50 text-[#14512f]",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        busy ? "bg-amber-500" : "bg-[#006b2c]",
                      )}
                    />
                    {statusLabel}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#edf3eb] px-2 py-0.5 text-[10px] font-bold text-[#14512f]">
                    {config.shortLabelFa}
                  </span>
                )}

                {priceAmount ? (
                  <span className="text-[13px] font-extrabold tabular-nums text-[#006b2c]">
                    {priceAmount}
                    {priceBasis ? (
                      <span className="mr-1 text-[10px] font-medium text-[#6e7b6c]">
                        / {priceBasis}
                      </span>
                    ) : null}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-[#6e7b6c]">
                    قیمت توافقی
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f0f3ff] text-[#3e4a3d] transition hover:bg-[#e7eeff] hover:text-[#111c2d]"
              aria-label="بستن"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-slate-100 bg-[#fafbfa] px-3.5 py-2.5">
        {onRequest ? (
          <Button
            type="button"
            onClick={onRequest}
            className="h-11 flex-1 gap-1.5 rounded-full bg-[#006b2c] text-[13px] font-bold hover:bg-[#00873a]"
          >
            {avatarUrl ? (
              <span className="relative size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-white/40">
                <Image
                  src={avatarUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="20px"
                />
              </span>
            ) : (
              <UserRound className="size-3.5" />
            )}
            درخواست از این ارائه‌دهنده
          </Button>
        ) : null}
        <Link
          href={profileHref}
          className="inline-flex h-11 flex-1 items-center justify-center gap-0.5 rounded-full border border-slate-100 bg-white text-[13px] font-bold text-[#111c2d] transition hover:bg-[#f7f8f6]"
        >
          مشاهده پروفایل
          <ChevronLeft className="size-4 text-[#6e7b6c]" />
        </Link>
      </div>
    </div>
  );
};
