"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import { useDebounce } from "@/hooks/use-debounce";

import type { CityOption, ProvinceOption } from "@/features/ads/api/classified-feed.types";

type ProvincesApiResponse = {
  status: string;
  message: string;
  data: ProvinceOption[];
};

type CitiesApiResponse = {
  status: string;
  message: string;
  data: CityOption[];
};

export type PlaceSearchHit = {
  cityId: number;
  cityName: string;
  provinceId: number;
  provinceName: string;
  label: string;
};

type PlacesApiResponse = {
  status: string;
  message: string;
  data: PlaceSearchHit[];
};

export const useProvinces = () => {
  return useQuery({
    queryKey: ["locations", "provinces"],
    queryFn: async () => {
      if (!API_URL) return [] as ProvinceOption[];

      const response = await apiRequest<undefined, ProvincesApiResponse>(
        `${API_URL}/locations/provinces`,
        "GET",
      );

      return response.data ?? [];
    },
    staleTime: 10 * 60_000,
  });
};

export const useCities = (provinceId?: number | null) => {
  return useQuery({
    queryKey: ["locations", "cities", provinceId],
    enabled: Boolean(provinceId),
    queryFn: async () => {
      if (!API_URL || !provinceId) return [] as CityOption[];

      const response = await apiRequest<undefined, CitiesApiResponse>(
        `${API_URL}/locations/cities?provinceId=${provinceId}`,
        "GET",
      );

      return response.data ?? [];
    },
    staleTime: 10 * 60_000,
  });
};

/** Free-text city search across all provinces (`/locations/places`). */
export const usePlaceSearch = (query: string, enabled = true) => {
  const debounced = useDebounce(query.trim(), 280);
  return useQuery({
    queryKey: ["locations", "places", debounced],
    enabled: enabled && debounced.length >= 1,
    queryFn: async () => {
      if (!API_URL || !debounced) return [] as PlaceSearchHit[];
      const response = await apiRequest<undefined, PlacesApiResponse>(
        `${API_URL}/locations/places?q=${encodeURIComponent(debounced)}&limit=30`,
        "GET",
      );
      return response.data ?? [];
    },
    staleTime: 30_000,
  });
};
