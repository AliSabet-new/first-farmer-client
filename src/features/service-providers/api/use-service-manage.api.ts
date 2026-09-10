"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse } from "@/features/businesses/types";
import { serviceProviderKeys } from "@/features/service-providers/api/use-service-providers.api";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import type {
  ServiceAvailabilitySlot,
  ServiceEquipmentOutage,
  ServiceOffering,
  ServicePricingBasis,
} from "@/features/service-providers/types";

const ME = "/me/service";

export type UpsertServiceRatePayload = {
  category: ServiceCategoryPhase0;
  title: string;
  description?: string;
  pricingBasis?: ServicePricingBasis;
  priceRate?: number | null;
  isAvailable?: boolean;
  status?: "ACTIVE" | "INACTIVE";
  specialtyJson?: Record<string, unknown>;
  cover?: File | null;
};

const appendRateFields = (formData: FormData, payload: UpsertServiceRatePayload) => {
  formData.append("category", payload.category);
  formData.append("title", payload.title);
  if (payload.description) formData.append("description", payload.description);
  if (payload.pricingBasis) formData.append("pricingBasis", payload.pricingBasis);
  if (payload.priceRate != null) formData.append("priceRate", String(payload.priceRate));
  if (payload.isAvailable != null) {
    formData.append("isAvailable", String(payload.isAvailable));
  }
  if (payload.status) formData.append("status", payload.status);
  if (payload.specialtyJson) {
    formData.append("specialtyJson", JSON.stringify(payload.specialtyJson));
  }
  if (payload.cover) formData.append("media", payload.cover);
};

export const useCreateServiceRate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpsertServiceRatePayload) => {
      const formData = new FormData();
      appendRateFields(formData, payload);
      const response = await apiForm.post<ApiResponse<ServiceOffering>>(
        `${ME}/offerings`,
        { body: formData },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("نرخ ثبت شد");
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت نرخ ناموفق بود");
    },
  });
};

/** @deprecated Prefer useCreateServiceRate */
export const useCreateServiceOffering = useCreateServiceRate;

export const useUpdateServiceRate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: UpsertServiceRatePayload & { id: number }) => {
      const formData = new FormData();
      appendRateFields(formData, payload);
      const response = await apiForm.patch<ApiResponse<ServiceOffering>>(
        `${ME}/offerings/${id}`,
        { body: formData },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("نرخ به‌روز شد");
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی نرخ ناموفق بود");
    },
  });
};

/** @deprecated Prefer useUpdateServiceRate */
export const useUpdateServiceOffering = useUpdateServiceRate;

export const useDeleteServiceRate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`${ME}/offerings/${id}`);
    },
    onSuccess: () => {
      toast.success("نرخ حذف شد");
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "حذف نرخ ناموفق بود");
    },
  });
};

/** @deprecated Prefer useDeleteServiceRate */
export const useDeleteServiceOffering = useDeleteServiceRate;

export const usePatchPresenceSharing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (presenceSharingEnabled: boolean) => {
      const response = await api.patch<
        ApiResponse<unknown>,
        { presenceSharingEnabled: boolean }
      >(`${ME}/presence-sharing`, {
        body: { presenceSharingEnabled },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("اشتراک موقعیت به‌روز شد");
      void queryClient.invalidateQueries({ queryKey: businessKeys.mine() });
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
      latitude?: number;
      longitude?: number;
      status?: "AVAILABLE" | "BUSY" | "OFFLINE";
      source?: "MANUAL" | "GPS" | "JOB";
    }) => {
      const response = await api.put<ApiResponse<unknown>, typeof body>(
        `${ME}/presence`,
        { body },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("وضعیت حضور به‌روز شد");
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
      void queryClient.invalidateQueries({ queryKey: businessKeys.mine() });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی حضور ناموفق بود");
    },
  });
};

export const useGoOfflineServicePresence = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.post(`${ME}/presence/offline`);
    },
    onSuccess: () => {
      toast.success("از نقشه پنهان شدید");
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "خروج از نقشه ناموفق بود");
    },
  });
};

/* ─── Calendar / outages ─────────────────────────────────────────────────── */

export const serviceCalendarKeys = {
  all: ["service-calendar"] as const,
  slots: (params?: Record<string, unknown>) =>
    [...serviceCalendarKeys.all, "slots", params ?? {}] as const,
  outages: () => [...serviceCalendarKeys.all, "outages"] as const,
};

export const useMyServiceAvailabilitySlots = (
  params?: { from?: string; to?: string; status?: string; limit?: number },
  enabled = true,
) =>
  useQuery({
    queryKey: serviceCalendarKeys.slots(params),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{ data: ServiceAvailabilitySlot[] } | ServiceAvailabilitySlot[]>
      >(`${ME}/calendar/slots`, {
        params: {
          limit: params?.limit ?? 200,
          from: params?.from,
          to: params?.to,
          status: params?.status,
        },
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 15_000,
  });

export const useCreateAvailabilitySlot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      startsAt: string;
      endsAt: string;
      status?: "FREE" | "BLOCKED" | "BOOKED";
      note?: string;
    }) => {
      const response = await api.post<ApiResponse<ServiceAvailabilitySlot>, typeof body>(
        `${ME}/calendar/slots`,
        { body },
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.success(
        variables.status === "BLOCKED"
          ? "بازه مسدود شد"
          : variables.status === "BOOKED"
            ? "کار روی تقویم ثبت شد"
            : "بازه آزاد شد",
      );
      if (data) {
        queryClient.setQueriesData<ServiceAvailabilitySlot[]>(
          { queryKey: [...serviceCalendarKeys.all, "slots"] },
          (prev) => {
            const list = Array.isArray(prev) ? prev : [];
            const withoutOverlap = list.filter((slot) => {
              if (
                slot.status !== "FREE" &&
                slot.status !== "BLOCKED" &&
                !(slot.status === "BOOKED" && slot.bookedByRequestId == null)
              ) {
                return true;
              }
              const a0 = new Date(slot.startsAt).getTime();
              const a1 = new Date(slot.endsAt).getTime();
              const b0 = new Date(variables.startsAt).getTime();
              const b1 = new Date(variables.endsAt).getTime();
              return !(a0 < b1 && a1 > b0);
            });
            return [data, ...withoutOverlap];
          },
        );
      }
      void queryClient.invalidateQueries({ queryKey: serviceCalendarKeys.all });
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت بازه ناموفق بود");
    },
  });
};

export const useDeleteAvailabilitySlot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`${ME}/calendar/slots/${id}`);
    },
    onSuccess: () => {
      toast.success("بازه حذف شد");
      void queryClient.invalidateQueries({ queryKey: serviceCalendarKeys.all });
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "حذف بازه ناموفق بود");
    },
  });
};

export const useMyServiceOutages = (enabled = true) =>
  useQuery({
    queryKey: serviceCalendarKeys.outages(),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{ data: ServiceEquipmentOutage[] } | ServiceEquipmentOutage[]>
      >(`${ME}/outages`);
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 15_000,
  });

export const useDeclareServiceOutage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      startsAt: string;
      endsAt: string;
      reason?: string;
    }) => {
      const response = await api.post<ApiResponse<ServiceEquipmentOutage>, typeof body>(
        `${ME}/outages`,
        { body },
      );
      return response.data;
    },
    onSuccess: (data) => {
      const delayed = data?.delayedJobIds?.length ?? 0;
      toast.success(
        delayed > 0
          ? `عدم دسترسی ثبت شد؛ ${delayed.toLocaleString("fa-IR")} کار تأخیر خورد`
          : "عدم دسترسی ثبت شد",
      );
      void queryClient.invalidateQueries({ queryKey: serviceCalendarKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["service-jobs"] });
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت عدم دسترسی ناموفق بود");
    },
  });
};

export const useResolveServiceOutage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await api.post<ApiResponse<ServiceEquipmentOutage>>(
        `${ME}/outages/${id}/resolve`,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("اعلام خرابی بسته شد");
      void queryClient.invalidateQueries({ queryKey: serviceCalendarKeys.all });
      void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "بستن اعلام خرابی ناموفق بود");
    },
  });
};
