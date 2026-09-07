"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse } from "@/features/businesses/types";
import { serviceProviderKeys } from "@/features/service-providers/api/use-service-providers.api";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import type { ServiceOffering, ServicePricingBasis } from "@/features/service-providers/types";

export type UpsertServiceOfferingPayload = {
  category: ServiceCategoryPhase0;
  title: string;
  description?: string;
  pricingBasis?: ServicePricingBasis;
  priceRate?: number | null;
  isAvailable?: boolean;
  status?: "ACTIVE" | "INACTIVE";
  provinceId?: number | null;
  cityId?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  specialtyJson?: Record<string, unknown>;
  cover?: File | null;
};

export const useCreateServiceOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpsertServiceOfferingPayload) => {
      const formData = new FormData();
      formData.append("category", payload.category);
      formData.append("title", payload.title);
      if (payload.description) formData.append("description", payload.description);
      if (payload.pricingBasis) formData.append("pricingBasis", payload.pricingBasis);
      if (payload.priceRate != null) {
        formData.append("priceRate", String(payload.priceRate));
      }
      if (payload.isAvailable != null) {
        formData.append("isAvailable", String(payload.isAvailable));
      }
      if (payload.status) formData.append("status", payload.status);
      if (payload.cityId != null) formData.append("cityId", String(payload.cityId));
      if (payload.provinceId != null) {
        formData.append("provinceId", String(payload.provinceId));
      }
      if (payload.latitude != null) {
        formData.append("baseLatitude", String(payload.latitude));
      }
      if (payload.longitude != null) {
        formData.append("baseLongitude", String(payload.longitude));
      }
      if (payload.address) formData.append("baseAddress", payload.address);
      if (payload.specialtyJson) {
        formData.append("specialtyJson", JSON.stringify(payload.specialtyJson));
      }
      if (payload.cover) formData.append("cover", payload.cover);

      const response = await apiForm.post<ApiResponse<ServiceOffering>>(
        "/me/business/service/offerings",
        { body: formData },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("خدمت با موفقیت ثبت شد");
      queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت خدمت ناموفق بود");
    },
  });
};

export const useUpdateServiceOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: UpsertServiceOfferingPayload & { id: number }) => {
      const formData = new FormData();
      formData.append("category", payload.category);
      formData.append("title", payload.title);
      if (payload.description != null) {
        formData.append("description", payload.description);
      }
      if (payload.pricingBasis) formData.append("pricingBasis", payload.pricingBasis);
      if (payload.priceRate != null) {
        formData.append("priceRate", String(payload.priceRate));
      }
      if (payload.isAvailable != null) {
        formData.append("isAvailable", String(payload.isAvailable));
      }
      if (payload.status) formData.append("status", payload.status);
      if (payload.cityId != null) formData.append("cityId", String(payload.cityId));
      if (payload.specialtyJson) {
        formData.append("specialtyJson", JSON.stringify(payload.specialtyJson));
      }
      if (payload.cover) formData.append("cover", payload.cover);

      const response = await apiForm.patch<ApiResponse<ServiceOffering>>(
        `/me/business/service/offerings/${id}`,
        { body: formData },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("خدمت به‌روز شد");
      queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی خدمت ناموفق بود");
    },
  });
};

export const useDeleteServiceOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/me/business/service/offerings/${id}`);
    },
    onSuccess: () => {
      toast.success("خدمت حذف شد");
      queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "حذف خدمت ناموفق بود");
    },
  });
};

export const usePatchPresenceSharing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (presenceSharingEnabled: boolean) => {
      const response = await api.patch<
        ApiResponse<unknown>,
        { presenceSharingEnabled: boolean }
      >("/me/business/service/presence-sharing", {
        body: { presenceSharingEnabled },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("اشتراک موقعیت به‌روز شد");
      queryClient.invalidateQueries({ queryKey: businessKeys.mine() });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی اشتراک موقعیت ناموفق بود");
    },
  });
};

export const useUpsertServicePresence = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      offeringId: number;
      latitude?: number;
      longitude?: number;
      status?: "AVAILABLE" | "BUSY" | "OFFLINE";
    }) => {
      const response = await api.put<ApiResponse<unknown>, typeof body>(
        "/me/business/service/presence",
        { body },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("وضعیت حضور به‌روز شد");
      queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
      queryClient.invalidateQueries({ queryKey: businessKeys.mine() });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی حضور ناموفق بود");
    },
  });
};

export const useGoOfflineServicePresence = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (offeringId: number) => {
      await api.post(`/me/business/service/presence/${offeringId}/offline`);
    },
    onSuccess: () => {
      toast.success("از نقشه خارج شدید");
      queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "خروج از نقشه ناموفق بود");
    },
  });
};
