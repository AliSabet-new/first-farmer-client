import type { StyleSpecification } from "maplibre-gl";
import type { FeatureCollection, LineString, Point } from "geojson";

import { formatCurrency } from "@/lib/format-currency";

import type { MapBaseStyleId, MapMarkerItem } from "@/features/map/api/map.types";

/** Brand colors (match globals.css --primary / --secondary). MapLibre paint needs hex. */
export const MAP_PRIMARY = "#008c45";
export const MAP_PRIMARY_SOFT = "#2db86a";
export const MAP_PRIMARY_DEEP = "#006b35";
export const MAP_SECONDARY = "#d4a03a";
export const MAP_ON_PRIMARY = "#ffffff";

/** Southwest → Northeast covering Iran with generous surrounding area. */
export const IRAN_BOUNDS: [[number, number], [number, number]] = [
  [38.5, 20.5],
  [69.5, 43.5],
];

export const IRAN_MIN_ZOOM = 0.01;
export const IRAN_MAX_ZOOM = 17;

export const IRAN_CENTER = {
  latitude: 32.4279,
  longitude: 53.688,
  zoom: 3.8,
};

const MAP_GLYPHS = "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf";

/** map.ir tile styles used in avalkeshavarz-4 (`p` = streets, `y` = satellite with labels). */
const MAP_IR_API_KEY = process.env.NEXT_PUBLIC_MAP_IR_API_KEY?.trim() ?? "";

/** Same public Mapbox token used by avalkeshavarz-4 MapConfig (override via env). */
const MAPBOX_ACCESS_TOKEN =
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN?.trim() ||
  "pk.eyJ1IjoiemltYWRldiIsImEiOiJjbHRmbWNzZWUwNTBzMmlvNWxxemxibmNkIn0._smmoJa2p-PkgquRI-q4sw";

const mapIrTileUrl = (styleCode: "p" | "y") =>
  `https://map.ir/raster/xyz/1.0.0/google:${styleCode}@EPSG:900913@png/{z}/{x}/{y}.png?x-api-key=${MAP_IR_API_KEY}`;

const rasterStyle = (
  id: string,
  tiles: string[],
  attribution: string,
  paint?: { saturation?: number; contrast?: number },
  maxzoom = 22,
): StyleSpecification => ({
  version: 8,
  glyphs: MAP_GLYPHS,
  sources: {
    [id]: {
      type: "raster",
      tiles,
      tileSize: 256,
      attribution,
    },
  },
  layers: [
    {
      id,
      type: "raster",
      source: id,
      minzoom: 0,
      maxzoom,
      paint: {
        "raster-saturation": paint?.saturation ?? 0,
        "raster-contrast": paint?.contrast ?? 0,
      },
    },
  ],
});

const cartoStreetsFallback = rasterStyle(
  "carto-voyager",
  ["https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"],
  "© CARTO · © OpenStreetMap",
  { saturation: -0.1, contrast: 0.04 },
);

const esriSatelliteFallback = rasterStyle(
  "esri-imagery",
  ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
  "© Esri",
  { saturation: 0, contrast: 0.06 },
);

/** avalkeshavarz-4 `default` — map.ir urban streets (`google:p`). */
const mapIrStreets = MAP_IR_API_KEY
  ? rasterStyle("mapir-streets", [mapIrTileUrl("p")], "© map.ir")
  : cartoStreetsFallback;

/** avalkeshavarz-4 `satellite` — map.ir satellite (`google:y`). */
const mapIrSatellite = MAP_IR_API_KEY
  ? rasterStyle("mapir-satellite", [mapIrTileUrl("y")], "© map.ir")
  : esriSatelliteFallback;

/** avalkeshavarz-4 `standard` — Mapbox streets-v11 (main `/map` default). */
const mapboxStreets = rasterStyle(
  "mapbox-streets",
  [
    `https://api.mapbox.com/styles/v1/mapbox/streets-v11/tiles/{z}/{x}/{y}?access_token=${MAPBOX_ACCESS_TOKEN}`,
  ],
  "© Mapbox",
);

/** avalkeshavarz-4 `openstreet`. */
const openStreetMap = rasterStyle(
  "openstreet",
  ["https://a.tile.openstreetmap.org/{z}/{x}/{y}.png"],
  "© OpenStreetMap contributors",
);

export const MAP_STYLES: Record<MapBaseStyleId, StyleSpecification> = {
  // Core layers from avalkeshavarz-4 (same IDs + tile sources)
  default: mapIrStreets,
  satellite: mapIrSatellite,
  standard: mapboxStreets,
  openstreet: openStreetMap,
  // Extra layers kept from this client
  light: rasterStyle(
    "carto-positron",
    ["https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"],
    "© CARTO · © OpenStreetMap",
    { saturation: -0.2, contrast: 0.02 },
  ),
  dark: rasterStyle(
    "carto-dark",
    ["https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"],
    "© CARTO · © OpenStreetMap",
    { saturation: 0.05, contrast: 0.08 },
  ),
  terrain: rasterStyle(
    "opentopomap",
    ["https://tile.opentopomap.org/{z}/{x}/{y}.png"],
    "© OpenTopoMap · © OpenStreetMap",
    { saturation: -0.05, contrast: 0.05 },
  ),
  outdoors: rasterStyle(
    "esri-topo",
    ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"],
    "© Esri · © OpenStreetMap",
    { saturation: -0.05, contrast: 0.04 },
  ),
};

/**
 * Same default layer as main `/map` (`mapLayerParser.withDefault`).
 * Keep map-page, equipment map, and service maps in sync via this id.
 */
export const MAP_PAGE_DEFAULT_LAYER_ID: MapBaseStyleId = "openstreet";

/**
 * Default basemap for full-screen maps (services, equipment, …).
 * Matches `/map` page default layer.
 */
export const DEFAULT_MAP_STYLE = MAP_STYLES[MAP_PAGE_DEFAULT_LAYER_ID];

/** OpenStreetMap basemap for create/edit location pickers (products, ads, supplier apply, …). */
export const FORM_MAP_STYLE = MAP_STYLES.openstreet;

export const markersToGeoJson = (
  items: MapMarkerItem[],
): FeatureCollection<Point> => ({
  type: "FeatureCollection",
  features: items.map((item) => ({
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: [item.longitude, item.latitude],
    },
    properties: {
      id: item.id,
      kind: item.kind,
      title: item.title,
      cityName: item.cityName,
      provinceName: item.provinceName,
      href: item.href,
      price: item.price == null ? null : String(item.price),
      coverImage: item.coverImage,
      locationLabel: item.locationLabel,
    },
  })),
});

export const formatMapPrice = (value: string | number | null | undefined) => {
  if (value == null || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return `${formatCurrency(num)} تومان`;
};

export const buildGoogleMapsDirectionsUrl = (
  destination: { latitude: number; longitude: number },
  origin?: { latitude: number; longitude: number } | null,
) => {
  const dest = `${destination.latitude},${destination.longitude}`;
  if (origin) {
    return `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${dest}&travelmode=driving`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`;
};

export const fetchDrivingRoute = async (
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number },
) => {
  const url = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("route_failed");
  const payload = (await response.json()) as {
    routes?: Array<{
      distance: number;
      duration: number;
      geometry: LineString;
    }>;
  };
  const route = payload.routes?.[0];
  if (!route?.geometry) throw new Error("route_empty");
  return {
    distanceKm: route.distance / 1000,
    durationMin: route.duration / 60,
    geojson: {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: {},
          geometry: route.geometry,
        },
      ],
    },
  };
};
