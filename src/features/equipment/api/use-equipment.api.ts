"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import type { ApiPagination, ApiResponse, PaginatedPayload } from "@/features/businesses/types";

import type {
  EquipmentKind,
  EquipmentMarker,
  EquipmentMode,
  EquipmentOffering,
  EquipmentRequest,
  EquipmentQuote,
  EquipmentOrder,
} from "@/features/equipment/types";

const businessQueryKey = ["business"] as const;

export const equipmentKeys = {
  all: ["equipment"] as const,
  feed: (params: Record<string, unknown>) => [...equipmentKeys.all, "feed", params] as const,
  markers: (params: Record<string, unknown>) => [...equipmentKeys.all, "markers", params] as const,
  detail: (id: number) => [...equipmentKeys.all, "detail", id] as const,
  mine: (businessId?: number) => [...equipmentKeys.all, "mine", businessId ?? "all"] as const,
  byBusiness: (businessId: number) => [...equipmentKeys.all, "business", businessId] as const,
  myRequests: () => [...equipmentKeys.all, "requests", "mine"] as const,
  incomingRequests: () => [...equipmentKeys.all, "requests", "incoming"] as const,
  request: (id: number) => [...equipmentKeys.all, "requests", id] as const,
  myOrders: () => [...equipmentKeys.all, "orders", "mine"] as const,
};

export type EquipmentFeedParams = {
  page?: number;
  limit?: number;
  equipmentKind?: EquipmentKind;
  mode?: EquipmentMode;
  provinceId?: number;
  cityId?: number;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  search?: string;
  businessId?: number;
  availableOnly?: boolean;
};

export const useEquipmentFeed = (params: EquipmentFeedParams) => {
  return useQuery({
    queryKey: equipmentKeys.feed(params),
    queryFn: async () => {
      const response = await api.get<ApiResponse<PaginatedPayload<EquipmentOffering>>>("/equipment", {
        params: {
          page: params.page ?? 0,
          limit: params.limit ?? 20,
          equipmentKind: params.equipmentKind,
          mode: params.mode,
          provinceId: params.provinceId,
          cityId: params.cityId,
          latitude: params.latitude,
          longitude: params.longitude,
          radiusKm: params.radiusKm,
          search: params.search,
          businessId: params.businessId,
          availableOnly: params.availableOnly ?? true,
        },
      });
      return response.data;
    },
    staleTime: 30_000,
  });
};

export const useEquipmentMarkers = (params: {
  equipmentKind?: EquipmentKind;
  mode?: EquipmentMode;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: equipmentKeys.markers(params),
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentMarker[]>>("/equipment/markers", {
        params,
      });
      return response.data ?? [];
    },
    staleTime: 30_000,
  });
};

export const useEquipmentDetail = (id: number, coords?: { latitude?: number; longitude?: number }) => {
  return useQuery({
    queryKey: equipmentKeys.detail(id),
    enabled: id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentOffering>>(`/equipment/${id}`, {
        params: {
          latitude: coords?.latitude,
          longitude: coords?.longitude,
        },
      });
      return response.data;
    },
    gcTime: Infinity,
  });
};

export const useMyEquipment = (businessId?: number) => {
  return useQuery({
    queryKey: equipmentKeys.mine(businessId),
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentOffering[]>>("/equipment/mine", {
        params: { businessId },
      });
      return response.data ?? [];
    },
  });
};

export const useCreateEquipmentOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiForm.post<ApiResponse<EquipmentOffering>>("/equipment", {
        body: formData,
      });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      void queryClient.invalidateQueries({ queryKey: businessQueryKey });
      toast.success("ماشین با موفقیت ثبت شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت ماشین ناموفق بود");
    },
  });
};

export const useUpdateEquipmentOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: FormData }) => {
      const response = await apiForm.patch<ApiResponse<EquipmentOffering>>(`/equipment/${id}`, {
        body: formData,
      });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      void queryClient.invalidateQueries({ queryKey: businessQueryKey });
      toast.success("ماشین به‌روزرسانی شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی ناموفق بود");
    },
  });
};

export const useDeleteEquipmentOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.delete<ApiResponse<{ id: number; deleted: boolean }>>(`/equipment/${id}`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      void queryClient.invalidateQueries({ queryKey: businessQueryKey });
      toast.success("ماشین حذف شد");
    },
  });
};

export type CreateEquipmentRequestPayload = {
  equipmentKind: EquipmentKind;
  visibility: "OPEN_BID" | "DIRECT";
  mode: EquipmentMode;
  targetBusinessId?: number;
  targetOfferingId?: number;
  title: string;
  description: string;
  provinceId: number;
  cityId: number;
  latitude: number;
  longitude: number;
  radiusKm?: number;
  acreageHectares?: number;
  crop?: string;
  operationType?: string;
  rentalDays?: number;
  requiresOperator?: boolean;
  neededFrom?: string;
  neededTo?: string;
};

export const useCreateEquipmentRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateEquipmentRequestPayload) => {
      const response = await api.post<ApiResponse<EquipmentRequest>>("/equipment/requests", {
        body: payload,
      });
      return response.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("درخواست ماشین ثبت شد");
      return data;
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت درخواست ناموفق بود");
    },
  });
};

export const useMyEquipmentRequests = () => {
  return useQuery({
    queryKey: equipmentKeys.myRequests(),
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentRequest[]>>("/equipment/requests/mine");
      return response.data ?? [];
    },
  });
};

export const useIncomingEquipmentRequests = (enabled = true) => {
  return useQuery({
    queryKey: equipmentKeys.incomingRequests(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentRequest[]>>("/equipment/requests/incoming");
      return response.data ?? [];
    },
  });
};

export const useEquipmentRequestDetail = (id: number) => {
  return useQuery({
    queryKey: equipmentKeys.request(id),
    enabled: id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentRequest>>(`/equipment/requests/${id}`);
      return response.data;
    },
  });
};

export const useCreateEquipmentQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      requestId,
      quotedPrice,
      message,
      businessId,
      offeringId,
    }: {
      requestId: number;
      quotedPrice: number;
      message?: string;
      businessId?: number;
      offeringId?: number;
    }) => {
      const response = await api.post<ApiResponse<EquipmentQuote>>(`/equipment/requests/${requestId}/quotes`, {
        body: { quotedPrice, message, businessId, offeringId },
      });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("پیشنهاد ثبت شد");
    },
  });
};

export const useAcceptEquipmentQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quoteId: number) => {
      const response = await api.post<
        ApiResponse<{ orderId: number; requestId: number; quoteId: number; request: EquipmentRequest }>
      >(`/equipment/quotes/${quoteId}/accept`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("پیشنهاد پذیرفته شد");
    },
  });
};

export const useRejectEquipmentQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quoteId: number) => {
      const response = await api.post<ApiResponse<EquipmentQuote>>(`/equipment/quotes/${quoteId}/reject`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("پیشنهاد رد شد");
    },
  });
};

export const useWithdrawEquipmentQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quoteId: number) => {
      const response = await api.post<ApiResponse<EquipmentQuote>>(`/equipment/quotes/${quoteId}/withdraw`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("پیشنهاد پس گرفته شد");
    },
  });
};

export const useCancelEquipmentRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: number) => {
      const response = await api.post<ApiResponse<EquipmentRequest>>(
        `/equipment/requests/${requestId}/cancel`,
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("درخواست لغو شد");
    },
  });
};

export const useMyEquipmentOrders = () => {
  return useQuery({
    queryKey: equipmentKeys.myOrders(),
    queryFn: async () => {
      const response = await api.get<ApiResponse<EquipmentOrder[]>>("/equipment/orders/mine");
      return response.data ?? [];
    },
  });
};

export const useUpdateEquipmentOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: number;
      status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
    }) => {
      const response = await api.patch<ApiResponse<EquipmentOrder>>(`/equipment/orders/${orderId}/status`, {
        body: { status },
      });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      toast.success("وضعیت سفارش به‌روزرسانی شد");
    },
    onError: (error: Error) => toast.error(error.message),
  });
};

export type { ApiPagination };
