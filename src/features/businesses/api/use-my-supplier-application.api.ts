"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export const supplierApplicationKeys = {
  all: ["supplier-application"] as const,
  mine: () => [...supplierApplicationKeys.all, "mine"] as const,
  mineList: () => [...supplierApplicationKeys.all, "mine", "list"] as const,
};

export const useMySupplierApplication = (enabled = true) => {
  return useQuery({
    queryKey: supplierApplicationKeys.mine(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplierApplication | null>>(
        "/supplier-applications/mine",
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
