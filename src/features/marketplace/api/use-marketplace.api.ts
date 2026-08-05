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
  myRequests: (kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT") =>
    [...marketplaceKeys.all, "my-requests", kind] as const,
  request: (id: number) => [...marketplaceKeys.all, "request", id] as const,
  incoming: (kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT") =>
    [...marketplaceKeys.all, "incoming", kind] as const,
  inquiryUnread: () => [...marketplaceKeys.all, "inquiry-unread"] as const,
  myOrders: () => [...marketplaceKeys.all, "my-orders"] as const,
  order: (id: number) => [...marketplaceKeys.all, "order", id] as const,
};

export const useMyMarketplaceRequests = (kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT") => {
  const query = useQuery({
    queryKey: marketplaceKeys.myRequests(kind),
    queryFn: async () => {
      const response = await api.get<ApiResponse<MarketplaceRequest[]>>(
        `/marketplace/requests/mine?kind=${kind}`,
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
    canLoadMore: false,
    fetchNextPage: async () => undefined,
    isFetchingNextPage: false,
    hasNextPage: false,
  };
};

export const useMarketplaceRequestDetail = (requestId: number) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: marketplaceKeys.request(requestId),
    enabled: requestId > 0,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<MarketplaceRequest & { proposals?: MarketplaceProposal[] }>
      >(`/marketplace/requests/${requestId}`);
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.inquiryUnread() });
      return response.data;
    },
    staleTime: 15_000,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status === "OPEN" ? 20_000 : false;
    },
  });
};

export const useIncomingMarketplaceRequests = (
  enabled = true,
  kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT",
) => {
  return useQuery({
    queryKey: marketplaceKeys.incoming(kind),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<MarketplaceRequest[]>>(
        `/marketplace/requests/incoming?kind=${kind}`,
      );
      return response.data ?? [];
    },
    staleTime: 30_000,
  });
};

export const usePriceInquiryUnreadCount = (enabled = true) => {
  return useQuery({
    queryKey: marketplaceKeys.inquiryUnread(),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{ buyerUnread: number; supplierUnread: number; unread: number }>
      >("/marketplace/price-inquiries/unread-count");
      return response.data ?? { buyerUnread: 0, supplierUnread: 0, unread: 0 };
    },
    staleTime: 15_000,
    refetchInterval: 60_000,
  });
};

export type CreatePriceInquiryPayload = {
  supplierProductId: number;
  quantity: number;
  description?: string;
  shareContact?: boolean;
  referenceImage?: File | null;
};

export const useCreatePriceInquiry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreatePriceInquiryPayload) => {
      const form = new FormData();
      form.set("supplierProductId", String(payload.supplierProductId));
      form.set("quantity", String(payload.quantity));
      if (payload.description?.trim()) form.set("description", payload.description.trim());
      if (payload.shareContact != null) form.set("shareContact", String(payload.shareContact));
      if (payload.referenceImage) form.set("referenceImage", payload.referenceImage);

      const response = await apiForm.post<ApiResponse<MarketplaceRequest>>(
        "/marketplace/price-inquiries",
        { body: form },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("استعلام قیمت ارسال شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "ثبت استعلام ناموفق بود"),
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
  availableQty?: number;
  supplierProductId?: number;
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

export const useDeletePriceInquiry = (requestId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.delete<ApiResponse<{ id: number; deleted: boolean }>>(
        `/marketplace/requests/${requestId}`,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("استعلام حذف شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.removeQueries({ queryKey: marketplaceKeys.request(requestId) });
    },
    onError: (error: Error) => toast.error(error.message || "حذف استعلام ناموفق بود"),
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