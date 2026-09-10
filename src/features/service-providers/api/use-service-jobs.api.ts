"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import type { ApiResponse, PaginatedPayload } from "@/features/businesses/types";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import { serviceProviderKeys } from "@/features/service-providers/api/use-service-providers.api";
import type {
  ServiceJobQuote,
  ServiceJobRequest,
  ServicePricingBasis,
  ServiceRequestKind,
} from "@/features/service-providers/types";

export const serviceJobKeys = {
  all: ["service-jobs"] as const,
  list: (
    role: "requester" | "provider",
    kind?: ServiceRequestKind,
    category?: string,
  ) =>
    [...serviceJobKeys.all, "list", role, kind ?? "all", category ?? "all"] as const,
  detail: (id: number) => [...serviceJobKeys.all, "detail", id] as const,
};

export type CreateServiceJobPayload = {
  category: ServiceCategoryPhase0;
  /** @deprecated Derived from targetServiceProfileId — optional for compat */
  kind?: ServiceRequestKind;
  targetServiceProfileId?: number;
  targetOfferingId?: number;
  title: string;
  description?: string;
  cityId?: number;
  jobLatitude?: number;
  jobLongitude?: number;
  jobAddress?: string;
  windowFrom?: string;
  windowTo?: string;
  windowFlexible?: boolean;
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
  proposedWindowFrom?: string;
  proposedWindowTo?: string;
};

const invalidateJobs = (queryClient: ReturnType<typeof useQueryClient>) => {
  void queryClient.invalidateQueries({ queryKey: serviceJobKeys.all });
};

const invalidateCalendar = (queryClient: ReturnType<typeof useQueryClient>) => {
  void queryClient.invalidateQueries({ queryKey: ["service-calendar"] });
  void queryClient.invalidateQueries({ queryKey: serviceProviderKeys.all });
};

export const useServiceJobs = (
  role: "requester" | "provider",
  opts?: {
    kind?: ServiceRequestKind;
    category?: ServiceCategoryPhase0;
    enabled?: boolean;
  },
) =>
  useQuery({
    queryKey: serviceJobKeys.list(role, opts?.kind, opts?.category),
    enabled: opts?.enabled ?? true,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<PaginatedPayload<ServiceJobRequest> | ServiceJobRequest[]>
      >("/service-jobs", {
        params: {
          role,
          kind: opts?.kind,
          category: opts?.category,
          limit: 50,
        },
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
      const targeted = Boolean(
        payload.targetServiceProfileId || payload.targetOfferingId,
      );
      const body = {
        ...payload,
        // Server derives kind from target; keep legacy fields for older servers
        kind: targeted ? "DIRECT_INQUIRY" : "OPEN_REQUEST",
        visibility: targeted ? "DIRECT" : "OPEN",
        targetBusinessId: payload.targetServiceProfileId,
      };
      const response = await api.post<ApiResponse<ServiceJobRequest>>(
        "/service-jobs",
        { body },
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
      proposedWindowFrom,
      proposedWindowTo,
    }: CreateServiceQuotePayload) => {
      const response = await api.post<ApiResponse<ServiceJobQuote>>(
        `/service-jobs/${jobId}/quotes`,
        {
          body: {
            price,
            pricingBasis,
            message,
            offeringId,
            ...(proposedWindowFrom && proposedWindowTo
              ? { proposedWindowFrom, proposedWindowTo }
              : {}),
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
      invalidateCalendar(queryClient);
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
    mutationFn: async ({ jobId, quoteId }: { jobId: number; quoteId: number }) => {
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
      invalidateCalendar(queryClient);
      toast.success("پیشنهاد قیمت پذیرفته شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "پذیرش پیشنهاد ناموفق بود");
    },
  });
};

export const useRejectServiceQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, quoteId }: { jobId: number; quoteId: number }) => {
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
      invalidateCalendar(queryClient);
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
    mutationFn: async ({ jobId, quoteId }: { jobId: number; quoteId: number }) => {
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
      invalidateCalendar(queryClient);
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
        { body: { status, cancelReason } },
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      invalidateCalendar(queryClient);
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

export const useProposeServiceReschedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      proposedWindowFrom,
      proposedWindowTo,
    }: {
      jobId: number;
      proposedWindowFrom: string;
      proposedWindowTo: string;
    }) => {
      const response = await api.post<ApiResponse<unknown>>(
        `/service-jobs/${jobId}/propose-reschedule`,
        { body: { proposedWindowFrom, proposedWindowTo } },
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      invalidateCalendar(queryClient);
      toast.success("زمان جایگزین پیشنهاد شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "پیشنهاد زمان جدید ناموفق بود");
    },
  });
};

export const useConfirmServiceReschedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      proposedWindowFrom,
      proposedWindowTo,
    }: {
      jobId: number;
      proposedWindowFrom?: string;
      proposedWindowTo?: string;
    }) => {
      const response = await api.post<ApiResponse<ServiceJobRequest>>(
        `/service-jobs/${jobId}/confirm-reschedule`,
        {
          body:
            proposedWindowFrom && proposedWindowTo
              ? { proposedWindowFrom, proposedWindowTo }
              : {},
        },
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      invalidateJobs(queryClient);
      void queryClient.invalidateQueries({
        queryKey: serviceJobKeys.detail(variables.jobId),
      });
      invalidateCalendar(queryClient);
      toast.success("زمان جدید تأیید شد");
    },
    onError: (error: Error) => {
      toast.error(error.message || "تأیید زمان جدید ناموفق بود");
    },
  });
};
