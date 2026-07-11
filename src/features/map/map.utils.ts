import type { StyleSpecification } from "maplibre-gl";

import type { MapBaseStyleId, MapMarkerItem } from "@/features/map/api/map.types";

export const IRAN_CENTER = { latitude: 32.4279, longitude: 53.688, zoom: 5.35 };

const MAP_GLYPHS = "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf";

const rasterStyle = (
  id: string,
  tiles: string[],
  attribution: string,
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
      maxzoom: 19,
      paint: {
        "raster-saturation": id === "carto-dark" ? 0.05 : -0.15,
        "raster-contrast": id === "carto-dark" ? 0.08 : 0.04,
      },
    },
  ],
});

export const MAP_STYLES: Record<MapBaseStyleId, StyleSpecification> = {
  streets: rasterStyle(
    "carto-voyager",
    ["https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"],
    "© CARTO · © OpenStreetMap",
  ),
  dark: rasterStyle(
    "carto-dark",
    ["https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"],
    "© CARTO · © OpenStreetMap",
  ),
  satellite: rasterStyle(
    "esri",
    ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
    "© Esri",
  ),
};

export const markersToGeoJson = (
  items: MapMarkerItem[],
): GeoJSON.FeatureCollection<GeoJSON.Point> => ({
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
      href: item.href,
      price: item.price == null ? null : String(item.price),
      coverImage: item.coverImage,
      locationLabel: item.locationLabel,
    },
  })),
});

export const selectedMarkerGeoJson = (
  item: MapMarkerItem | null,
): GeoJSON.FeatureCollection<GeoJSON.Point> => ({
  type: "FeatureCollection",
  features: item
    ? [
        {
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [item.longitude, item.latitude],
          },
          properties: { id: item.id },
        },
      ]
    : [],
});

export const formatMapPrice = (value: string | number | null | undefined) => {
  if (value == null || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return `${new Intl.NumberFormat("fa-IR").format(Math.round(num))} تومان`;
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
): Promise<{
  geometry: GeoJSON.LineString;
  distanceKm: number;
  durationMin: number;
} | null> => {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}` +
    `?overview=full&geometries=geojson`;

  const response = await fetch(url);
  if (!response.ok) return null;

  const body = (await response.json()) as {
    code?: string;
    routes?: Array<{
      distance: number;
      duration: number;
      geometry: GeoJSON.LineString;
    }>;
  };

  const route = body.routes?.[0];
  if (!route?.geometry) return null;

  return {
    geometry: route.geometry,
    distanceKm: route.distance / 1000,
    durationMin: route.duration / 60,
  };
};
