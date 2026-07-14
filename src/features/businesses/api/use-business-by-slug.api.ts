"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { ApiResponse, BusinessProfile, BusinessProduct } from "@/features/businesses/types";

export type BusinessDetail = BusinessProfile & {
  products?: BusinessProduct[];
};

export const useBusinessBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["business", slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const response = await api.get<ApiResponse<BusinessDetail>>(`/businesses/${slug}`);
      return response.data;
    },
    staleTime: 60_000,
  });
};
