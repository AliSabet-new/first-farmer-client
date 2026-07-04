"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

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
