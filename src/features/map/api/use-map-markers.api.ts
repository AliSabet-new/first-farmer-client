"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import {
  getProductProcessStatusDisplay,
  getProductProcessStatusLabel,
} from "@/features/products/utils/product-process-status-display";

import type {
  MapLayerId,
  MapMarkerItem,
  MapMarkersApiResponse,
} from "@/features/map/api/map.types";

const normalizeMarker = (item: MapMarkerItem): MapMarkerItem | null => {
  const latitude = Number(item.latitude);
  const longitude = Number(item.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  if (item.kind === "product") {
    const listingDates = {
      processStatus: item.processStatus ?? null,
      harvestedAt: item.harvestedAt ?? null,
      publishedAt: item.publishedAt ?? item.createdAt ?? null,
      createdAt: item.createdAt ?? null,
      preSaleDays: item.preSaleDays ?? null,
    };
    const display = getProductProcessStatusDisplay(listingDates);
    // Match product cards: hide expired «استعلام موجودی» and non-field statuses.
    if (
      display.isExpired ||
      (display.effectiveStatus !== "BEFORE_HARVEST" &&
        display.effectiveStatus !== "HARVESTING")
    ) {
      return null;
    }
  }

  const formattedWeight = formatProductWeight(
    item.weight != null ? String(item.weight) : null,
    item.weightUnit,
  );
  const publishedAt = item.publishedAt ?? item.createdAt ?? null;
  const listingDates = {
    processStatus: item.processStatus ?? null,
    harvestedAt: item.harvestedAt ?? null,
    publishedAt,
    createdAt: item.createdAt ?? null,
    preSaleDays: item.preSaleDays ?? null,
  };
  const display = getProductProcessStatusDisplay(listingDates);

  return {
    ...item,
    latitude,
    longitude,
    coverImage: resolveMapMarkerCoverUrl(item.coverImage, item.kind),
    weightLabel: formattedWeight.label ?? item.weightLabel ?? null,
    weightUnit: formattedWeight.unit ?? item.weightUnit ?? null,
    processStatus: display.effectiveStatus ?? item.processStatus ?? null,
    processStatusLabel:
      getProductProcessStatusLabel(listingDates) ?? item.processStatusLabel ?? null,
    isNegotiable: Boolean(item.isNegotiable),
    publishedAt,
  };
};

export const useMapMarkers = (layers: MapLayerId[], limit = 300) => {
  const layersKey = layers.slice().sort().join(",") || "none";

  return useQuery({
    queryKey: ["map", "markers", layersKey, limit],
    enabled: layers.length > 0,
    queryFn: async () => {
      const markersResponse = await api.get<MapMarkersApiResponse>("/landing/map-markers", {
        params: {
          limit,
          layers: layersKey,
        },
      });

      const items = (markersResponse.data?.items ?? [])
        .map((item) => normalizeMarker(item))
        .filter((item): item is MapMarkerItem => item != null);

      return {
        items,
        counts: markersResponse.data?.counts ?? {
          products: 0,
          ads: 0,
          total: 0,
        },
      };
    },
    staleTime: 60_000,
  });
};
