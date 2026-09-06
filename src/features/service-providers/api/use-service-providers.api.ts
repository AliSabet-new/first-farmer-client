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
  categories: () => [...serviceProviderKeys.all, "categories"] as const,
  directory: (params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "directory", params ?? {}] as const,
  detail: (slug: string) =>
    [...serviceProviderKeys.all, "detail", slug] as const,
  offerings: (category: string, params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "offerings", category, params ?? {}] as const,
  offering: (id: number) =>
    [...serviceProviderKeys.all, "offering", id] as const,
  markers: (category: string, params?: Record<string, unknown>) =>
    [...serviceProviderKeys.all, "markers", category, params ?? {}] as const,
  mineOfferings: () => [...serviceProviderKeys.all, "mine-offerings"] as const,
};

const categoryPath = (category: ServiceCategoryPhase0) =>
  SERVICE_CATEGORY_CONFIG[category].slug;

export const useServiceCategories = (enabled = true) =>
  useQuery({
    queryKey: serviceProviderKeys.categories(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<unknown[]>>(
        "/service-providers/categories",
      );
      return response.data ?? [];
    },
    staleTime: 60_000,
  });

export const useServiceOfferingsFeed = (
  category: ServiceCategoryPhase0,
  params?: { search?: string; limit?: number },
  enabled = true,
) =>
  useQuery({
    queryKey: serviceProviderKeys.offerings(category, params),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<PaginatedPayload<ServiceOffering> | ServiceOffering[]>
      >(`/services/${categoryPath(category)}/offerings`, {
        params: {
          search: params?.search || undefined,
          limit: params?.limit ?? 30,
        },
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 20_000,
  });

export const useServiceOffering = (id: number, enabled = true) =>
  useQuery({
    queryKey: serviceProviderKeys.offering(id),
    enabled: enabled && id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<ServiceOffering>>(
        `/service-offerings/${id}`,
      );
      return response.data ?? null;
    },
    staleTime: 20_000,
  });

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
      const normalize = (marker: ServiceMarker) => ({
        ...marker,
        businessName: marker.businessName ?? marker.business?.name ?? null,
        priceAmount: marker.priceAmount ?? marker.priceRate ?? null,
      });
      if (Array.isArray(payload)) {
        return { markers: payload.map(normalize), ttlSeconds: 120 };
      }
      return {
        markers: (payload?.markers ?? []).map(normalize),
        ttlSeconds: payload?.ttlSeconds ?? 120,
      };
    },
    staleTime: 15_000,
    refetchInterval: 30_000,
  });

export const useServiceProvidersDirectory = (
  params?: { category?: ServiceCategoryPhase0; search?: string },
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
          limit: 40,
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

export const useMyServiceOfferings = (enabled = true) =>
  useQuery({
    queryKey: serviceProviderKeys.mineOfferings(),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<PaginatedPayload<ServiceOffering> | ServiceOffering[]>
      >("/me/business/service/offerings", {
        params: { limit: 100 },
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 15_000,
  });
