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
  ServicePublicAvailability,
} from "@/features/service-providers/types";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import { SERVICE_CATEGORY_CONFIG } from "@/features/service-providers/service-category.registry";

export const serviceProviderKeys = {
  all: ["service-providers"] as const,
  directory: (params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "directory", params ?? {}] as const,
  detail: (slug: string) => [...serviceProviderKeys.all, "detail", slug] as const,
  markers: (category: string, params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "markers", category, params ?? {}] as const,
  availability: (serviceProfileId: number, params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "availability", serviceProfileId, params ?? {}] as const,
  mineRates: () => [...serviceProviderKeys.all, "mine-rates"] as const,
};

const categoryPath = (category: ServiceCategoryPhase0) =>
  SERVICE_CATEGORY_CONFIG[category].slug;

const normalizeMarker = (marker: ServiceMarker): ServiceMarker => {
  const slug = marker.slug ?? marker.business?.slug ?? null;
  const name =
    marker.name ?? marker.businessName ?? marker.business?.name ?? marker.title;
  return {
    ...marker,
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
  params?: { category?: ServiceCategoryPhase0; search?: string; limit?: number },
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
  });

export const useServicePublicAvailability = (
  serviceProfileId: number,
  params?: { from?: string; to?: string; limit?: number },
  enabled = true,
) =>
  useQuery({
    queryKey: serviceProviderKeys.availability(serviceProfileId, params),
    enabled: enabled && serviceProfileId > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<ServicePublicAvailability>>(
        "/service-providers/availability",
        {
          params: {
            serviceProfileId,
            from: params?.from,
            to: params?.to,
            limit: params?.limit ?? 90,
          },
        },
      );
      return (
        response.data ?? {
          serviceProfileId,
          data: [],
          outages: [],
          activeOutage: null,
        }
      );
    },
    staleTime: 20_000,
  });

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
