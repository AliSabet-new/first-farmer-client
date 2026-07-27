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
  mine: (category?: SupplierApplicationCategory, applicationId?: number | null) =>
    [
      ...supplierApplicationKeys.all,
      "mine",
      category ?? "latest",
      applicationId ?? "latest",
    ] as const,
  mineList: () => [...supplierApplicationKeys.all, "mine", "list"] as const,
};

export const useMySupplierApplication = (
  enabled = true,
  category?: SupplierApplicationCategory,
  applicationId?: number | null,
) => {
  return useQuery({
    queryKey: supplierApplicationKeys.mine(category, applicationId),
    enabled,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      if (applicationId != null && applicationId > 0) {
        params.set("applicationId", String(applicationId));
      }
      const query = params.toString() ? `?${params.toString()}` : "";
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
