"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm, ApiError } from "@/lib/api-client";

import type { BusinessKind } from "@/features/businesses/business-kind";
import type {
  ApiResponse,
  MarketplaceOrder,
  MarketplaceProposal,
  MarketplaceRequest,
  PaginatedPayload,
} from "@/features/businesses/types";

export type SupplyStack = BusinessKind;

const stackPath = (stack: SupplyStack) =>
  stack === "INPUTS" ? "/inputs-supply" : "/product-supply";

const ownerInboxPath = (stack: SupplyStack) =>
  stack === "INPUTS" ? "/me/business/inputs/requests" : "/me/business/product/requests";

export const marketplaceKeys = {
  all: ["marketplace"] as const,
  myRequests: (kind: "PRODUCT" | "PRICE_INQUIRY" | "RFP" = "PRODUCT", stack: SupplyStack = "PRODUCT") =>
    [...marketplaceKeys.all, "my-requests", stack, kind] as const,
  request: (id: number, stack: SupplyStack = "PRODUCT") =>
    [...marketplaceKeys.all, "request", stack, id] as const,
  incoming: (kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT", stack: SupplyStack = "PRODUCT") =>
    [...marketplaceKeys.all, "incoming", stack, kind] as const,
  inquiryUnread: () => [...marketplaceKeys.all, "inquiry-unread"] as const,
  myOrders: () => [...marketplaceKeys.all, "my-orders"] as const,
  order: (id: number) => [...marketplaceKeys.all, "order", id] as const,
};

const mapRequest = (
  row: MarketplaceRequest & {
    requestKind?: string;
    bids?: MarketplaceProposal[];
    ownerUnread?: boolean;
  },
  stack: SupplyStack,
): MarketplaceRequest => {
  const requestKind = row.requestKind ?? row.kind;
  return {
    ...row,
    businessKind: stack,
    kind: requestKind === "PRICE_INQUIRY" ? "PRICE_INQUIRY" : "PRODUCT",
    requestKind: requestKind === "PRICE_INQUIRY" ? "PRICE_INQUIRY" : "RFP",
    visibility: row.visibility === "DIRECT" ? "DIRECT" : "OPEN_BID",
    proposals: row.proposals ?? row.bids ?? [],
    supplierProductId: row.supplierProductId ?? row.listingId ?? null,
    supplierUnread: row.supplierUnread ?? row.ownerUnread ?? false,
  };
};

const fetchPagedRequests = async (path: string, stack: SupplyStack, extra?: Record<string, string>) => {
  const response = await api.get<ApiResponse<PaginatedPayload<MarketplaceRequest>>>(path, {
    params: { page: 0, limit: 50, ...extra },
  });
  return (response.data?.data ?? []).map((row) => mapRequest(row, stack));
};

export const useMyMarketplaceRequests = (
  kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT",
  stack: SupplyStack = "PRODUCT",
) => {
  const query = useQuery({
    queryKey: marketplaceKeys.myRequests(kind, stack),
    queryFn: async () => {
      const rows = await fetchPagedRequests(`${stackPath(stack)}/requests/mine`, stack);
      if (kind === "PRICE_INQUIRY") {
        return rows.filter((row) => row.kind === "PRICE_INQUIRY");
      }
      return rows.filter((row) => row.kind !== "PRICE_INQUIRY");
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

export const useMarketplaceRequestDetail = (requestId: number, stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: marketplaceKeys.request(requestId, stack),
    enabled: requestId > 0,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<MarketplaceRequest & { proposals?: MarketplaceProposal[]; bids?: MarketplaceProposal[] }>
      >(`${stackPath(stack)}/requests/${requestId}`);
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.inquiryUnread() });
      return response.data ? mapRequest(response.data, stack) : undefined;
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
  stack: SupplyStack = "PRODUCT",
) => {
  return useQuery({
    queryKey: marketplaceKeys.incoming(kind, stack),
    enabled,
    queryFn: async () => {
      const rows = await fetchPagedRequests(ownerInboxPath(stack), stack);
      if (kind === "PRICE_INQUIRY") {
        return rows.filter((row) => row.kind === "PRICE_INQUIRY");
      }
      return rows.filter((row) => row.kind !== "PRICE_INQUIRY");
    },
    staleTime: 30_000,
    retry: false,
  });
};

export const usePriceInquiryUnreadCount = (enabled = true) => {
  return useQuery({
    queryKey: marketplaceKeys.inquiryUnread(),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{ buyerUnread: number; supplierUnread: number; unread: number }>
      >("/product-supply/price-inquiries/unread-count");
      return {
        buyerUnread: Number(response.data?.buyerUnread ?? 0),
        supplierUnread: Number(response.data?.supplierUnread ?? 0),
        unread: Number(response.data?.unread ?? 0),
      };
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
};

export type CreatePriceInquiryPayload = {
  listingId?: number;
  supplierProductId?: number;
  quantity: number;
  description?: string;
  message?: string;
  cityId?: number;
  stack?: SupplyStack;
  referenceImage?: File | null;
};

export const useCreatePriceInquiry = (stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreatePriceInquiryPayload) => {
      const listingId = payload.listingId ?? payload.supplierProductId;
      const path = `${stackPath(payload.stack ?? stack)}/price-inquiries`;
      const message = payload.message ?? payload.description;

      if (payload.referenceImage) {
        const formData = new FormData();
        formData.append("listingId", String(listingId ?? 0));
        formData.append("quantity", String(payload.quantity));
        if (message) formData.append("message", message);
        if (payload.cityId != null) formData.append("cityId", String(payload.cityId));
        formData.append("referenceImage", payload.referenceImage);
        const response = await apiForm.post<ApiResponse<MarketplaceRequest>>(path, {
          body: formData,
        });
        return response.data;
      }

      const response = await api.post<
        ApiResponse<MarketplaceRequest>,
        { listingId: number; quantity: number; message?: string; cityId?: number }
      >(path, {
        body: {
          listingId: listingId ?? 0,
          quantity: payload.quantity,
          message,
          cityId: payload.cityId,
        },
      });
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
  provinceId?: number;
  cityId?: number;
  visibility: "OPEN_BID" | "DIRECT" | "OPEN";
  targetBusinessId?: number;
  listingId?: number;
  deliveryMode?: string;
  deadlineAt?: string;
  pricePreference?: string;
  budgetPrice?: number;
  targetSupplierRoles?: string[];
  activeDays?: number;
  stack?: SupplyStack;
  referenceImage?: File | null;
};

export const useCreateMarketplaceRequest = (stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateMarketplaceRequestPayload) => {
      const deadlineAt =
        payload.deadlineAt ??
        (payload.activeDays
          ? new Date(Date.now() + payload.activeDays * 24 * 60 * 60 * 1000).toISOString()
          : undefined);
      const response = await api.post<
        ApiResponse<MarketplaceRequest>,
        Record<string, unknown>
      >(`${stackPath(payload.stack ?? stack)}/requests`, {
        body: {
          title: payload.title,
          productType: payload.productType,
          description: payload.description,
          quantity: payload.quantity,
          unit: payload.unit,
          provinceId: payload.provinceId,
          cityId: payload.cityId,
          visibility: payload.visibility === "DIRECT" ? "DIRECT" : "OPEN",
          targetBusinessId: payload.targetBusinessId,
          listingId: payload.listingId,
          deliveryMode: payload.deliveryMode,
          deadlineAt,
          pricePreference: payload.pricePreference,
          budgetPrice: payload.budgetPrice,
        },
      });
      return response.data ? mapRequest(response.data, payload.stack ?? stack) : response.data;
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
  unit?: string;
  message?: string;
  deliveryDays?: number;
  availableQty?: number;
  supplierProductId?: number;
  listingId?: number;
  images?: File[];
  stack?: SupplyStack;
};

export const useCreateProposal = (stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateProposalPayload) => {
      const { requestId, images = [], ...body } = payload;
      const resolvedStack = payload.stack ?? stack;
      const path = `${stackPath(resolvedStack)}/requests/${requestId}/bids`;

      if (images.length > 0) {
        const formData = new FormData();
        formData.append("price", String(body.price));
        if (body.unit) formData.append("unit", body.unit);
        if (body.message) formData.append("message", body.message);
        if (body.deliveryDays != null) formData.append("deliveryDays", String(body.deliveryDays));
        if (body.availableQty != null) formData.append("availableQty", String(body.availableQty));
        const listingId = body.listingId ?? body.supplierProductId;
        if (listingId != null) formData.append("listingId", String(listingId));
        images.forEach((file) => formData.append("media", file));
        const response = await apiForm.post<ApiResponse<MarketplaceProposal>>(path, {
          body: formData,
        });
        return response.data;
      }

      const response = await api.post<ApiResponse<MarketplaceProposal>, Record<string, unknown>>(
        path,
        {
          body: {
            price: body.price,
            unit: body.unit,
            message: body.message,
            deliveryDays: body.deliveryDays,
            availableQty: body.availableQty,
            listingId: body.listingId ?? body.supplierProductId,
          },
        },
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      toast.success("پیشنهاد قیمت ارسال شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(variables.requestId, variables.stack ?? stack),
      });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال پیشنهاد ناموفق بود"),
  });
};

export const useAcceptProposal = (requestId: number, stack: SupplyStack = "PRODUCT") => {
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
        }>,
        { bidId: number }
      >(`${stackPath(stack)}/requests/${requestId}/accept-bid`, {
        body: { bidId: proposalId },
      });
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
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.request(requestId, stack) });
    },
    onError: (error: Error) => toast.error(error.message || "پذیرش پیشنهاد ناموفق بود"),
  });
};

export const useCancelMarketplaceRequest = (requestId: number, stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.post<ApiResponse<MarketplaceRequest>>(
        `${stackPath(stack)}/requests/${requestId}/cancel`,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("درخواست لغو شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.request(requestId, stack) });
    },
    onError: (error: Error) => toast.error(error.message || "لغو درخواست ناموفق بود"),
  });
};

export const useDeletePriceInquiry = (requestId: number, stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars?: { stack?: SupplyStack }) => {
      const primary = vars?.stack ?? stack;
      const tryDelete = (s: SupplyStack) =>
        api.delete<ApiResponse<{ id: number; deleted: boolean }>>(
          `${stackPath(s)}/price-inquiries/${requestId}`,
        );

      try {
        const response = await tryDelete(primary);
        return { data: response.data, stack: primary };
      } catch (error) {
        const other: SupplyStack = primary === "INPUTS" ? "PRODUCT" : "INPUTS";
        if (!(error instanceof ApiError) || error.status !== 404 || other === primary) {
          throw error;
        }
        const response = await tryDelete(other);
        return { data: response.data, stack: other };
      }
    },
    onSuccess: (result) => {
      toast.success("استعلام حذف شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.removeQueries({
        queryKey: marketplaceKeys.request(requestId, result.stack),
      });
      queryClient.removeQueries({
        queryKey: marketplaceKeys.request(requestId, stack),
      });
    },
    onError: (error: Error) => toast.error(error.message || "حذف استعلام ناموفق بود"),
  });
};

export const useMyMarketplaceOrders = (role?: "buyer" | "supplier") => {
  const query = useQuery({
    queryKey: [...marketplaceKeys.myOrders(), role ?? "all"] as const,
    queryFn: async () => [] as MarketplaceOrder[],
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
      stack?: SupplyStack;
    }) => {
      const status = payload.status === "CONFIRMED" ? "COMPLETED" : payload.status;
      if (status !== "COMPLETED" && status !== "CANCELLED") {
        throw new Error("این وضعیت پشتیبانی نمی‌شود");
      }
      const response = await api.patch<ApiResponse<MarketplaceOrder>, { status: "COMPLETED" | "CANCELLED" }>(
        `${stackPath(payload.stack ?? "PRODUCT")}/orders/${payload.orderId}`,
        { body: { status } },
      );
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
