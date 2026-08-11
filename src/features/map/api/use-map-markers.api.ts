"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { resolveMapMarkerCoverUrl } from "@/features/ads/api/listing-media.utils";
import { formatProductWeight } from "@/features/products/api/product-feed.utils";
import { getProductProcessStatusLabel } from "@/features/products/utils/product-process-status-display";

import type {
  MapLayerId,
  MapMarkerItem,
  MapMarkersApiResponse,
} from "@/features/map/api/map.types";

type ProductMetaApiItem = {
  id: number;
  weight?: string | number | null;
  weightUnit?: string | null;
  processStatus?: string | null;
  harvestedAt?: string | null;
  preSaleDays?: number | null;
  isNegotiable?: boolean | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  price?: string | number | null;
};

type OwnerProductsListResponse = {
  status: string;
  data: {
    data: ProductMetaApiItem[];
    pagination?: { hasNextPage?: boolean; total?: number };
  };
};

const fetchProductMetaById = async (limit: number) => {
  const byId = new Map<number, ProductMetaApiItem>();
  let page = 0;
  let hasNext = true;

  while (hasNext && page < Math.max(10, Math.ceil(limit / 50))) {
    const response = await api.get<OwnerProductsListResponse>("/owner-products", {
      params: {
        page,
        limit: Math.min(limit, 50),
        hasLocation: "1",
        sort: "newest",
      },
    });
    const rows = response.data?.data ?? [];
    for (const row of rows) byId.set(row.id, row);
    hasNext = Boolean(response.data?.pagination?.hasNextPage);
    page += 1;
    if (rows.length === 0) break;
  }

  return byId;
};

const normalizeMarker = (
  item: MapMarkerItem,
  meta?: ProductMetaApiItem,
): MapMarkerItem | null => {
  const latitude = Number(item.latitude);
  const longitude = Number(item.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  const weightRaw = meta?.weight ?? item.weight;
  const weightUnitRaw = meta?.weightUnit ?? item.weightUnit;
  const formattedWeight = formatProductWeight(
    weightRaw != null ? String(weightRaw) : null,
    weightUnitRaw,
  );
  const processStatus = meta?.processStatus ?? item.processStatus ?? null;
  const publishedAt =
    meta?.publishedAt ??
    item.publishedAt ??
    meta?.createdAt ??
    item.createdAt ??
    null;
  const isNegotiable = Boolean(meta?.isNegotiable ?? item.isNegotiable);

  return {
    ...item,
    latitude,
    longitude,
    price: meta?.price ?? item.price,
    coverImage: resolveMapMarkerCoverUrl(item.coverImage, item.kind),
    weight: weightRaw ?? null,
    weightLabel: formattedWeight.label ?? item.weightLabel ?? null,
    weightUnit: formattedWeight.unit ?? weightUnitRaw ?? null,
    processStatus,
    processStatusLabel:
      item.processStatusLabel ??
      getProductProcessStatusLabel({
        processStatus,
        harvestedAt: meta?.harvestedAt ?? item.harvestedAt,
        publishedAt,
        createdAt: meta?.createdAt ?? item.createdAt,
        preSaleDays: meta?.preSaleDays ?? item.preSaleDays,
      }),
    isNegotiable,
    publishedAt,
  };
};

export const useMapMarkers = (layers: MapLayerId[], limit = 300) => {
  const layersKey = layers.slice().sort().join(",") || "none";

  return useQuery({
    queryKey: ["map", "markers", layersKey, limit],
    enabled: layers.length > 0,
    queryFn: async () => {
      const [markersResponse, productMeta] = await Promise.all([
        api.get<MapMarkersApiResponse>("/landing/map-markers", {
          params: {
            limit,
            layers: layersKey,
          },
        }),
        layers.includes("products")
          ? fetchProductMetaById(limit)
          : Promise.resolve(new Map<number, ProductMetaApiItem>()),
      ]);

      const items = (markersResponse.data?.items ?? [])
        .map((item) =>
          normalizeMarker(
            item,
            item.kind === "product" ? productMeta.get(item.id) : undefined,
          ),
        )
        .filter((item): item is MapMarkerItem => item != null)
        .filter((item) => {
          if (item.kind !== "product") return true;
          const status = item.processStatus;
          return status === "BEFORE_HARVEST" || status === "HARVESTING";
        });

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
