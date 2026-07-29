"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

import type {
  ApiResponse,
  MarketplaceOrder,
  MarketplaceProposal,
  MarketplaceRequest,
} from "@/features/businesses/types";

export const marketplaceKeys = {
  all: ["marketplace"] as const,
  myRequests: () => [...marketplaceKeys.all, "my-requests"] as const,
  request: (id: number) => [...marketplaceKeys.all, "request", id] as const,
  incoming: () => [...marketplaceKeys.all, "incoming"] as const,
  myOrders: () => [...marketplaceKeys.all, "my-orders"] as const,
  order: (id: number) => [...marketplaceKeys.all, "order", id] as const,
};

export const useMyMarketplaceRequests = () => {
  const query = useQuery({
    queryKey: marketplaceKeys.myRequests(),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MarketplaceRequest[]>>("/marketplace/requests/mine");
      return response.data ?? [];
    },
    staleTime: 30_000,
  });

  const items = query.data ?? [];

  return {
    ...query,
    items,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: false,
    fetchNextPage: async () => undefined,
    isFetchingNextPage: false,
    hasNextPage: false,
  };
};

export const useMarketplaceRequestDetail = (requestId: number) => {
  return useQuery({
    queryKey: marketplaceKeys.request(requestId),
    enabled: requestId > 0,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<MarketplaceRequest & { proposals?: MarketplaceProposal[] }>
      >(`/marketplace/requests/${requestId}`);
      return response.data;
    },
    staleTime: 15_000,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status === "OPEN" ? 20_000 : false;
    },
  });
};

export const useIncomingMarketplaceRequests = (enabled = true) => {
  return useQuery({
    queryKey: marketplaceKeys.incoming(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<MarketplaceRequest[]>>(
        "/marketplace/requests/incoming",
      );
      return response.data ?? [];
    },
    staleTime: 30_000,
  });
};

export type CreateMarketplaceRequestPayload = {
  title: string;
  productType?: string;
  description: string;
  quantity: number;
  unit?: string;
  provinceId: number;
  cityId: number;
  visibility: "OPEN_BID" | "DIRECT";
  targetBusinessId?: number;
  deliveryMode?: string;
  deadlineAt?: string;
  pricePreference?: string;
  budgetPrice?: number;
  targetSupplierRoles?: string[];
  activeDays?: number;
  referenceImage?: File | null;
};

export const useCreateMarketplaceRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateMarketplaceRequestPayload) => {
      const form = new FormData();
      form.set("title", payload.title);
      if (payload.productType?.trim()) form.set("productType", payload.productType.trim());
      form.set("description", payload.description);
      form.set("quantity", String(payload.quantity));
      if (payload.unit) form.set("unit", payload.unit);
      form.set("provinceId", String(payload.provinceId));
      form.set("cityId", String(payload.cityId));
      form.set("visibility", payload.visibility);
      if (payload.targetBusinessId) form.set("targetBusinessId", String(payload.targetBusinessId));
      if (payload.deliveryMode) form.set("deliveryMode", payload.deliveryMode);
      if (payload.deadlineAt) form.set("deadlineAt", payload.deadlineAt);
      if (payload.pricePreference) form.set("pricePreference", payload.pricePreference);
      if (payload.budgetPrice != null) form.set("budgetPrice", String(payload.budgetPrice));
      if (payload.targetSupplierRoles?.length) form.set("targetSupplierRoles", JSON.stringify(payload.targetSupplierRoles));
      if (payload.activeDays != null) form.set("activeDays", String(payload.activeDays));
      if (payload.referenceImage) form.set("referenceImage", payload.referenceImage);

      const response = await apiForm.post<ApiResponse<MarketplaceRequest>>("/marketplace/requests", {
        body: form,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "ثبت درخواست ناموفق بود"),
  });
};

export type CreateProposalPayload = {
  requestId: number;
  businessId?: number;
  price: number;
  message?: string;
  deliveryDays?: number;
  availableQty: number;
};

export const useCreateProposal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateProposalPayload) => {
      const { requestId, ...body } = payload;
      const response = await api.post<
        ApiResponse<MarketplaceProposal>,
        Omit<CreateProposalPayload, "requestId">
      >(`/marketplace/requests/${requestId}/proposals`, { body });
      return response.data;
    },
    onSuccess: (_data, variables) => {
      toast.success("پیشنهاد قیمت ارسال شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.request(variables.requestId) });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال پیشنهاد ناموفق بود"),
  });
};

export const useAcceptProposal = (requestId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (proposalId: number) => {
      const response = await api.post<
        ApiResponse<{
          orderId: number;
          requestId: number;
          proposalId: number;
          remainingQuantity?: number;
          fulfilled?: boolean;
        }>
      >(`/marketplace/proposals/${proposalId}/accept`);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(
        data?.fulfilled
          ? "پیشنهاد پذیرفته شد و درخواست تکمیل شد"
          : data?.orderId
            ? `پیشنهاد پذیرفته شد — سفارش #${data.orderId}`
            : "پیشنهاد پذیرفته شد",
      );
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.request(requestId) });
    },
    onError: (error: Error) => toast.error(error.message || "پذیرش پیشنهاد ناموفق بود"),
  });
};

export const useCancelMarketplaceRequest = (requestId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.post<ApiResponse<MarketplaceRequest>>(
        `/marketplace/requests/${requestId}/cancel`,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("درخواست لغو شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.request(requestId) });
    },
    onError: (error: Error) => toast.error(error.message || "لغو درخواست ناموفق بود"),
  });
};

export const useMyMarketplaceOrders = (role?: "buyer" | "supplier") => {
  const query = useQuery({
    queryKey: [...marketplaceKeys.myOrders(), role ?? "all"] as const,
    queryFn: async () => {
      const qs = role ? `?role=${role}` : "";
      const response = await api.get<ApiResponse<MarketplaceOrder[]>>(
        `/marketplace/orders/mine${qs}`,
      );
      return response.data ?? [];
    },
    staleTime: 30_000,
  });

  const items = query.data ?? [];

  return {
    ...query,
    items,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
  };
};

export const useUpdateMarketplaceOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      orderId: number;
      status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
    }) => {
      const response = await api.patch<
        ApiResponse<MarketplaceOrder>,
        { status: "CONFIRMED" | "COMPLETED" | "CANCELLED" }
      >(`/marketplace/orders/${payload.orderId}/status`, {
        body: { status: payload.status },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("وضعیت سفارش به‌روز شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.myOrders() });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی سفارش ناموفق بود"),
  });
};