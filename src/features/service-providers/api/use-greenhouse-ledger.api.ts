"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import type { ApiResponse } from "@/features/businesses/types";

const inventoryKey = ["greenhouse-inventory"] as const;
const capacityKey = ["greenhouse-capacity"] as const;

export type GreenhouseInventoryRow = {
  id: number;
  crop: string;
  variety: string | null;
  plantKind: "SEEDLING" | "SAPLING" | "POTTED_PLANT" | string;
  supplyMode?: "STOCK" | "SEED_TO_SEEDLING";
  stage: "SEEDLING" | "READY_FOR_TRANSPLANT" | string;
  unit: "TRAY" | "PLANT" | "POT" | string;
  cellsPerTray: number | null;
  containerLabel: string | null;
  minOrderQty: number | null;
  substrate: string | null;
  quantity: number;
  reservedQuantity: number;
  available: number;
  readyFrom: string | null;
  notes: string | null;
  priceAmount: number | null;
  visibility: "PUBLIC" | "HIDDEN" | string;
  listingStatus: "ACTIVE" | "DEPLETED" | "WITHDRAWN" | string;
};

export type GreenhouseCapacityRow = {
  id: number;
  intent: "RESERVE_CAPACITY" | "RENT_SPACE" | string;
  crop: string | null;
  variety: string | null;
  unit: string;
  totalAmount: number;
  reservedAmount: number;
  available: number;
  windowFrom: string | null;
  windowTo: string | null;
  notes: string | null;
  visibility: "PUBLIC" | "HIDDEN" | string;
  status: "OPEN" | "CLOSED" | string;
};

export const useGreenhouseInventory = () =>
  useQuery({
    queryKey: inventoryKey,
    queryFn: async () => {
      const response = await api.get<ApiResponse<GreenhouseInventoryRow[]>>(
        "/me/service/greenhouse/inventory",
      );
      return response.data ?? [];
    },
  });

export const useGreenhouseCapacity = () =>
  useQuery({
    queryKey: capacityKey,
    queryFn: async () => {
      const response = await api.get<ApiResponse<GreenhouseCapacityRow[]>>(
        "/me/service/greenhouse/capacity",
      );
      return response.data ?? [];
    },
  });

export const useCreateGreenhouseInventory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const response = await api.post<ApiResponse<GreenhouseInventoryRow>>(
        "/me/service/greenhouse/inventory",
        { body },
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKey });
      toast.success("موجودی نشا ثبت شد");
    },
    onError: (error: Error) => toast.error(error.message || "ثبت موجودی ناموفق بود"),
  });
};

export const useUpdateGreenhouseInventory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => {
      const response = await api.patch<ApiResponse<GreenhouseInventoryRow>>(
        `/me/service/greenhouse/inventory/${id}`,
        { body },
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKey });
      toast.success("موجودی به‌روز شد");
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی موجودی ناموفق بود"),
  });
};

export const useDeleteGreenhouseInventory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete<ApiResponse<unknown>>(`/me/service/greenhouse/inventory/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKey });
      toast.success("موجودی حذف شد");
    },
    onError: (error: Error) => toast.error(error.message || "حذف موجودی ناموفق بود"),
  });
};

export const useCreateGreenhouseCapacity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const response = await api.post<ApiResponse<GreenhouseCapacityRow>>(
        "/me/service/greenhouse/capacity",
        { body },
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: capacityKey });
      toast.success("ظرفیت ثبت شد");
    },
    onError: (error: Error) => toast.error(error.message || "ثبت ظرفیت ناموفق بود"),
  });
};

export const useUpdateGreenhouseCapacity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => {
      const response = await api.patch<ApiResponse<GreenhouseCapacityRow>>(
        `/me/service/greenhouse/capacity/${id}`,
        { body },
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: capacityKey });
      toast.success("ظرفیت به‌روز شد");
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی ظرفیت ناموفق بود"),
  });
};

export const useDeleteGreenhouseCapacity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete<ApiResponse<unknown>>(`/me/service/greenhouse/capacity/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: capacityKey });
      toast.success("ظرفیت حذف شد");
    },
    onError: (error: Error) => toast.error(error.message || "حذف ظرفیت ناموفق بود"),
  });
};
