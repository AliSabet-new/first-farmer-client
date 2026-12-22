"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type {
  ApiResponse,
  PaginatedPayload,
  ServiceMarker,
  ServiceMarkersResponse,
  ServiceOffering,
  ServiceProviderPublic,
} from "@/features/service-providers/types";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import { SERVICE_CATEGORY_CONFIG } from "@/features/service-providers/service-category.registry";

export const serviceProviderKeys = {
  all: ["service-providers"] as const,
  directory: (params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "directory", params ?? {}] as const,
  detail: (slug: string) => [...serviceProviderKeys.all, "detail", slug] as const,
  detailById: (id: number) => [...serviceProviderKeys.all, "detail-id", id] as const,
  markers: (category: string, params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "markers", category, params ?? {}] as const,
  mineRates: () => [...serviceProviderKeys.all, "mine-rates"] as const,
};

const categoryPath = (category: ServiceCategoryPhase0) =>
  SERVICE_CATEGORY_CONFIG[category].slug;

const toCoord = (value: string | number | null | undefined) => {
  if (value == null || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
};

/** Fix legacy rows where latitude/longitude were stored in reverse order. */
const normalizeIranCoords = (latitude: number, longitude: number) => {
  const latLooksLikeIranLng = latitude >= 44 && latitude <= 63;
  const lngLooksLikeIranLat = longitude >= 25 && longitude <= 40;
  if (latLooksLikeIranLng && lngLooksLikeIranLat) {
    return { latitude: longitude, longitude: latitude };
  }
  return { latitude, longitude };
};

const normalizeMarker = (marker: ServiceMarker): ServiceMarker => {
  const slug = marker.slug ?? marker.business?.slug ?? null;
  const name =
    marker.name ?? marker.businessName ?? marker.business?.name ?? marker.title;
  const rawLat = toCoord(marker.latitude);
  const rawLng = toCoord(marker.longitude);
  const coords =
    rawLat != null && rawLng != null
      ? normalizeIranCoords(rawLat, rawLng)
      : { latitude: rawLat, longitude: rawLng };
  return {
    ...marker,
    latitude: coords.latitude ?? marker.latitude,
    longitude: coords.longitude ?? marker.longitude,
    serviceProfileId: marker.serviceProfileId ?? marker.businessId ?? marker.id,
    businessId: marker.businessId ?? marker.serviceProfileId ?? marker.id,
    slug: slug ?? undefined,
    name: name ?? marker.title,
    businessName: marker.businessName ?? name ?? null,
    coverUrl: marker.coverUrl ?? marker.logoUrl ?? marker.business?.logoUrl ?? null,
    logoUrl: marker.logoUrl ?? marker.business?.logoUrl ?? null,
    offeringId: marker.offeringId ?? null,
  };
};

export const useServiceMarkers = (
  category: ServiceCategoryPhase0,
  params?: {
    latitude?: number;
    longitude?: number;
    radiusKm?: number;
    limit?: number;
  },
  enabled = true,
) =>
  useQuery({
    queryKey: serviceProviderKeys.markers(category, params),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<ServiceMarkersResponse | ServiceMarker[]>
      >(`/services/${categoryPath(category)}/markers`, {
        params: {
          lat: params?.latitude,
          lng: params?.longitude,
          radiusKm: params?.radiusKm,
          limit: Math.min(params?.limit ?? 200, 500),
        },
      });
      const payload = response.data;
      if (Array.isArray(payload)) {
        return { markers: payload.map(normalizeMarker), ttlSeconds: 120 };
      }
      return {
        markers: (payload?.markers ?? []).map(normalizeMarker),
        ttlSeconds: payload?.ttlSeconds ?? 120,
      };
    },
    staleTime: 15_000,
    refetchInterval: 30_000,
  });

export const useServiceProvidersDirectory = (
  params?: {
    category?: ServiceCategoryPhase0;
    search?: string;
    limit?: number;
    crop?: string;
    cityId?: number;
    intent?: "BUY_INVENTORY" | "RESERVE_CAPACITY" | "RENT_SPACE";
    hasStock?: boolean;
    hasCapacity?: boolean;
    plantKind?: "SEEDLING" | "SAPLING" | "POTTED_PLANT";
    growingSystem?: "SOIL" | "HYDROPONIC" | "SOILLESS" | "NFT" | "POT";
    supplyMode?: "STOCK" | "SEED_TO_SEEDLING";
    verified?: boolean;
    labTest?: "SOIL" | "WATER" | "NUTRIENT";
    sort?: "default" | "newest" | "experience" | "rating";
    forceOriginal?: boolean;
  },
  enabled = true,
) =>
  useQuery({
    queryKey: serviceProviderKeys.directory(params),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<PaginatedPayload<ServiceProviderPublic> | ServiceProviderPublic[]>
      >("/service-providers", {
        params: {
          category: params?.category,
          search: params?.search || undefined,
          limit: params?.limit ?? 40,
          crop: params?.crop || undefined,
          cityId: params?.cityId || undefined,
          intent: params?.intent,
          hasStock: params?.hasStock || undefined,
          hasCapacity: params?.hasCapacity || undefined,
          plantKind: params?.plantKind,
          growingSystem: params?.growingSystem,
          supplyMode: params?.supplyMode,
          verified: params?.verified || undefined,
          labTest: params?.labTest,
          sort: params?.sort && params.sort !== "default" ? params.sort : undefined,
          ...(params?.forceOriginal ? { forceOriginal: "1" } : {}),
        },
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 30_000,
  });

export const useServiceProviderBySlug = (slug: string, enabled = true) =>
  useQuery({
    queryKey: serviceProviderKeys.detail(slug),
    enabled: enabled && Boolean(slug.trim()),
    queryFn: async () => {
      const response = await api.get<ApiResponse<ServiceProviderPublic>>(
        `/service-providers/${encodeURIComponent(slug)}`,
      );
      return response.data ?? null;
    },
    staleTime: 30_000,
    gcTime: Infinity,
  });

/** Public profile by numeric service profile id (same payload as slug detail). */
export const useServiceProviderById = (id: number | null | undefined, enabled = true) =>
  useQuery({
    queryKey: serviceProviderKeys.detailById(id ?? 0),
    enabled: enabled && id != null && id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<ServiceProviderPublic>>(
        `/service-providers/${id}`,
      );
      return response.data ?? null;
    },
    staleTime: 30_000,
    gcTime: Infinity,
  });

// Phase 1: public availability hook removed — farmers never see provider calendar.
// Phase 3 may restore a paid-reserve availability client when بیعانه ships.

export const useMyServiceRates = (enabled = true) =>
  useQuery({
    queryKey: serviceProviderKeys.mineRates(),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<PaginatedPayload<ServiceOffering> | ServiceOffering[]>
      >("/me/service/offerings", {
        params: { limit: 100 },
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 15_000,
  });

/** @deprecated Prefer useMyServiceRates */
export const useMyServiceOfferings = useMyServiceRates;
