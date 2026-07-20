"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";

import type { MapLayerId, MapMarkerItem, MapMarkersApiResponse } from "@/features/map/api/map.types";

const normalizeMarker = (item: MapMarkerItem): MapMarkerItem | null => {
  const latitude = Number(item.latitude);
  const longitude = Number(item.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return {
    ...item,
    latitude,
    longitude,
    coverImage: resolveMapMarkerCoverUrl(item.coverImage, item.kind),
  };
};

export const useMapMarkers = (layers: MapLayerId[], limit = 80) => {
  const layersKey = layers.slice().sort().join(",") || "none";

  return useQuery({
    queryKey: ["map", "markers", layersKey, limit],
    enabled: layers.length > 0,
    queryFn: async () => {
      const response = await api.get<MapMarkersApiResponse>("/landing/map-markers", {
        params: {
          limit,
          layers: layersKey,
        },
      });

      const items = (response.data?.items ?? [])
        .map(normalizeMarker)
        .filter((item): item is MapMarkerItem => item != null);

      return {
        items,
        counts: response.data?.counts ?? { products: 0, ads: 0, total: 0 },
      };
    },
    staleTime: 60_000,
  });
};
