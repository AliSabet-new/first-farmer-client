"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import type { ApiResponse, PaginatedPayload } from "@/features/businesses/types";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import type {
  ServiceJobQuote,
  ServiceJobRequest,
  ServicePricingBasis,
  ServiceRequestVisibility,
} from "@/features/service-providers/types";

export const serviceJobKeys = {
  all: ["service-jobs"] as const,
  list: (role: "requester" | "provider") =>
    [...serviceJobKeys.all, "list", role] as const,
  detail: (id: number) => [...serviceJobKeys.all, "detail", id] as const,
};

export type CreateServiceJobPayload = {
  category: ServiceCategoryPhase0;
  visibility: ServiceRequestVisibility;
  targetBusinessId?: number;
  targetOfferingId?: number;
  title: string;
  description?: string;
  cityId?: number;
  jobLatitude?: number;
  jobLongitude?: number;
  jobAddress?: string;
  areaHectare?: number;
  preferredPricingBasis?: ServicePricingBasis;
  budgetAmount?: number;
  specialtyJson?: Record<string, unknown>;
};

export type CreateServiceQuotePayload = {
  jobId: number;
  price: number;
  pricingBasis?: ServicePricingBasis;
  message?: string;
  offeringId?: number;
};

const invalidateJobs = (queryClient: ReturnType<typeof useQueryClient>) => {
  void queryClient.invalidateQueries({ queryKey: serviceJobKeys.all });
};

export const useServiceJobs = (
  role: "requester" | "provider",
  enabled = true,
) =>
  useQuery({
    queryKey: serviceJobKeys.list(role),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<PaginatedPayload<ServiceJobRequest> | ServiceJobRequest[]>
      >("/service-jobs", {
        params: { role, limit: 50 },
      });
      const payload = response.data;
      if (Array.isArray(payload)) return payload;
      return payload?.data ?? [];
    },
    staleTime: 15_000,
  });

export const useServiceJobDetail = (id: number, enabled = true) =>
  useQuery({
    queryKey: serviceJobKeys.detail(id),
    enabled: enabled && id > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<ServiceJobRequest>>(
        `/service-jobs/${id}`,
      );
      return response.data ?? null;
    },
  });

export const useCreateServiceJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateServiceJobPayload) => {
      const response = await api.post<ApiResponse<ServiceJobRequest>>(
        "/service-jobs",
        { body: payload },
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateJobs(queryClient);
      toast.success("درخواست خدمت ثبت شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت درخواست خدمت ناموفق بود");
    },
  });
};

export const useCreateServiceQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      price,
      pricingBasis,
      message,
      offeringId,
    }: CreateServiceQuotePayload) => {
      const response = await api.post<ApiResponse<ServiceJobQuote>>(
        `/service-jobs/${jobId}/quotes`,
        {
          body: {
            price,
            pricingBasis,
            message,
            offeringId,
          },
        },
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      toast.success("پیشنهاد قیمت ثبت شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت پیشنهاد قیمت ناموفق بود");
    },
  });
};

export const useAcceptServiceQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      quoteId,
    }: {
      jobId: number;
      quoteId: number;
    }) => {
      const response = await api.post<ApiResponse<ServiceJobRequest>>(
        `/service-jobs/${jobId}/quotes/${quoteId}/accept`,
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      toast.success("پیشنهاد قیمت پذیرفته شد — گفتگو آماده است");
    },
    onError: (error: Error) => {
      toast.error(error.message || "پذیرش پیشنهاد ناموفق بود");
    },
  });
};

export const useRejectServiceQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      quoteId,
    }: {
      jobId: number;
      quoteId: number;
    }) => {
      const response = await api.post<ApiResponse<ServiceJobQuote>>(
        `/service-jobs/${jobId}/quotes/${quoteId}/reject`,
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      toast.success("پیشنهاد قیمت رد شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "رد پیشنهاد ناموفق بود");
    },
  });
};

export const useWithdrawServiceQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      quoteId,
    }: {
      jobId: number;
      quoteId: number;
    }) => {
      const response = await api.post<ApiResponse<ServiceJobQuote>>(
        `/service-jobs/${jobId}/quotes/${quoteId}/withdraw`,
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      toast.success("پیشنهاد قیمت پس گرفته شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "پس گرفتن پیشنهاد ناموفق بود");
    },
  });
};

export const usePatchServiceJobStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      status,
      cancelReason,
    }: {
      jobId: number;
      status: "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
      cancelReason?: string;
    }) => {
      const response = await api.patch<ApiResponse<ServiceJobRequest>>(
        `/service-jobs/${jobId}/status`,
        {
          body: {
            status,
            cancelReason,
          },
        },
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      toast.success(
        variables.status === "CANCELLED"
          ? "درخواست خدمت لغو شد"
          : "وضعیت درخواست به‌روزرسانی شد",
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "تغییر وضعیت ناموفق بود");
    },
  });
};
