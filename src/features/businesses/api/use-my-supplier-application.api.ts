"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type {
  ApiResponse,
  SupplierApplication,
  SupplierApplicationCategory,
} from "@/features/businesses/types";

export const supplierApplicationKeys = {
  all: ["supplier-application"] as const,
  mine: (category?: SupplierApplicationCategory) =>
    [...supplierApplicationKeys.all, "mine", category ?? "latest"] as const,
  mineList: () => [...supplierApplicationKeys.all, "mine", "list"] as const,
};

export const useMySupplierApplication = (
  enabled = true,
  category?: SupplierApplicationCategory,
) => {
  return useQuery({
    queryKey: supplierApplicationKeys.mine(category),
    enabled,
    queryFn: async () => {
      const query = category ? `?category=${category}` : "";
      const response = await api.get<ApiResponse<SupplierApplication | null>>(
        `/supplier-applications/mine${query}`,
      );
      return response.data ?? null;
    },
    staleTime: 30_000,
    retry: false,
  });
};

export const useMySupplierApplicationsList = (enabled = true) => {
  return useQuery({
    queryKey: supplierApplicationKeys.mineList(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplierApplication[]>>(
        "/supplier-applications/mine/list",
      );
      return response.data ?? [];
    },
    staleTime: 30_000,
    retry: false,
  });
};
