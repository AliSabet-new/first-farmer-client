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
  SupplyDeliveryKind,
  SupplyPaymentOutcome,
  SupplyPromotionFees,
  SupplyRfpQuota,
} from "@/features/businesses/types";
import { chatKeys } from "@/features/chat/api/chat.keys";

export type SupplyStack = BusinessKind;

const ALL_SUPPLY_STACKS: SupplyStack[] = ["PRODUCT", "INPUTS", "EQUIPMENT"];

const stackPath = (stack: SupplyStack) => {
  if (stack === "INPUTS") return "/inputs-supply";
  if (stack === "EQUIPMENT") return "/equipment-supply";
  return "/product-supply";
};

const ownerInboxPath = (stack: SupplyStack) => {
  if (stack === "INPUTS") return "/me/business/inputs/requests";
  if (stack === "EQUIPMENT") return "/me/business/equipment/requests";
  return "/me/business/product/requests";
};

export const marketplaceKeys = {
  all: ["marketplace"] as const,
  myRequests: (
    kind: "PRODUCT" | "PRICE_INQUIRY" | "RFP" = "PRODUCT",
    stack: SupplyStack = "PRODUCT",
  ) => [...marketplaceKeys.all, "my-requests", stack, kind] as const,
  request: (id: number, stack: SupplyStack = "PRODUCT") =>
    [...marketplaceKeys.all, "request", stack, id] as const,
  incoming: (
    kind: "PRODUCT" | "PRICE_INQUIRY" = "PRODUCT",
    stack: SupplyStack = "PRODUCT",
  ) => [...marketplaceKeys.all, "incoming", stack, kind] as const,
  inquiryUnread: () => [...marketplaceKeys.all, "inquiry-unread"] as const,
  myOrders: () => [...marketplaceKeys.all, "my-orders"] as const,
  order: (id: number) => [...marketplaceKeys.all, "order", id] as const,
  promotionFees: () => [...marketplaceKeys.all, "promotion-fees"] as const,
  rfpCredits: (stack: SupplyStack = "PRODUCT") =>
    [...marketplaceKeys.all, "rfp-credits", stack] as const,
  paymentQuote: (orderId: number, stack: SupplyStack = "PRODUCT") =>
    [...marketplaceKeys.all, "payment-quote", stack, orderId] as const,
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

const fetchPagedRequests = async (
  path: string,
  stack: SupplyStack,
  extra?: Record<string, string>,
) => {
  const response = await api.get<
    ApiResponse<PaginatedPayload<MarketplaceRequest>>
  >(path, {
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
      const rows = await fetchPagedRequests(
        `${stackPath(stack)}/requests/mine`,
        stack,
      );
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

export const useMarketplaceRequestDetail = (
  requestId: number,
  stack: SupplyStack = "PRODUCT",
) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: marketplaceKeys.request(requestId, stack),
    enabled: requestId > 0,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<
          MarketplaceRequest & {
            proposals?: MarketplaceProposal[];
            bids?: MarketplaceProposal[];
          }
        >
      >(`${stackPath(stack)}/requests/${requestId}`);
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.inquiryUnread(),
      });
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
      const response = await api.get<
        ApiResponse<
          PaginatedPayload<MarketplaceRequest> & { quota?: SupplyRfpQuota }
        >
      >(ownerInboxPath(stack), {
        params: {
          page: 0,
          limit: 50,
          requestKind: kind === "PRICE_INQUIRY" ? "PRICE_INQUIRY" : "RFP",
        },
      });
      const rows = (response.data?.data ?? []).map((row) =>
        mapRequest(row, stack),
      );
      return {
        items: rows,
        total: response.data?.pagination?.total ?? rows.length,
        quota: response.data?.quota ?? null,
        requiresVerification: Boolean(
          (response.data as { requiresVerification?: boolean } | undefined)
            ?.requiresVerification,
        ),
      };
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
      const stacks: SupplyStack[] = ALL_SUPPLY_STACKS;
      const responses = await Promise.all(
        stacks.map((stack) =>
          api.get<
            ApiResponse<{
              buyerUnread: number;
              supplierUnread: number;
              unread: number;
            }>
          >(`${stackPath(stack)}/price-inquiries/unread-count`),
        ),
      );
      return responses.reduce(
        (acc, response) => ({
          buyerUnread:
            acc.buyerUnread + Number(response.data?.buyerUnread ?? 0),
          supplierUnread:
            acc.supplierUnread + Number(response.data?.supplierUnread ?? 0),
          unread: acc.unread + Number(response.data?.unread ?? 0),
        }),
        { buyerUnread: 0, supplierUnread: 0, unread: 0 },
      );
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
  cityId: number;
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
        formData.append("cityId", String(payload.cityId));
        formData.append("referenceImage", payload.referenceImage);
        const response = await apiForm.post<ApiResponse<MarketplaceRequest>>(
          path,
          {
            body: formData,
          },
        );
        return response.data;
      }

      const response = await api.post<
        ApiResponse<MarketplaceRequest>,
        {
          listingId: number;
          quantity: number;
          message?: string;
          cityId?: number;
        }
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
    onError: (error: Error) =>
      toast.error(error.message || "ثبت استعلام ناموفق بود"),
  });
};

export type CreateMarketplaceRequestPayload = {
  title: string;
  productType?: string;
  description: string;
  quantity: number;
  unit?: string;
  provinceId?: number;
  cityId: number;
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
      const resolvedStack = payload.stack ?? stack;
      const path = `${stackPath(resolvedStack)}/requests`;
      const deadlineAt =
        payload.deadlineAt ??
        (payload.activeDays
          ? new Date(
              Date.now() + payload.activeDays * 24 * 60 * 60 * 1000,
            ).toISOString()
          : undefined);
      const visibility = payload.visibility === "DIRECT" ? "DIRECT" : "OPEN";
      // PRODUCT productType is free-text variety (display only). INPUTS/EQUIPMENT use
      // productType as the specialty enum for inbox matching.
      const activityCategories =
        resolvedStack !== "PRODUCT" && payload.productType?.trim()
          ? [payload.productType.trim()]
          : undefined;

      const bodyFields: Record<string, unknown> = {
        title: payload.title,
        productType: payload.productType,
        description: payload.description,
        quantity: payload.quantity,
        unit: payload.unit,
        cityId: payload.cityId,
        visibility,
        targetBusinessId: payload.targetBusinessId,
        listingId: payload.listingId,
        deliveryMode: payload.deliveryMode,
        deadlineAt,
        pricePreference: payload.pricePreference,
        budgetPrice: payload.budgetPrice,
        activityCategories,
      };

      if (payload.referenceImage) {
        const formData = new FormData();
        for (const [key, value] of Object.entries(bodyFields)) {
          if (value == null || value === "") continue;
          if (Array.isArray(value)) {
            formData.append(key, JSON.stringify(value));
            continue;
          }
          formData.append(key, String(value));
        }
        formData.append("referenceImage", payload.referenceImage);
        const response = await apiForm.post<ApiResponse<MarketplaceRequest>>(
          path,
          {
            body: formData,
          },
        );
        return response.data
          ? mapRequest(response.data, resolvedStack)
          : response.data;
      }

      const response = await api.post<
        ApiResponse<MarketplaceRequest>,
        Record<string, unknown>
      >(path, {
        body: bodyFields,
      });
      return response.data
        ? mapRequest(response.data, resolvedStack)
        : response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) =>
      toast.error(error.message || "ثبت درخواست ناموفق بود"),
  });
};

export type CreateProposalPayload = {
  requestId: number;
  businessId?: number;
  price: number;
  unit?: string;
  message?: string;
  deliveryDays?: number;
  deliveryKind: SupplyDeliveryKind;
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
        if (body.deliveryDays != null)
          formData.append("deliveryDays", String(body.deliveryDays));
        formData.append("deliveryKind", body.deliveryKind);
        if (body.availableQty != null)
          formData.append("availableQty", String(body.availableQty));
        const listingId = body.listingId ?? body.supplierProductId;
        if (listingId != null) formData.append("listingId", String(listingId));
        images.forEach((file) => formData.append("media", file));
        const response = await apiForm.post<ApiResponse<MarketplaceProposal>>(
          path,
          {
            body: formData,
          },
        );
        return response.data;
      }

      const response = await api.post<
        ApiResponse<MarketplaceProposal>,
        Record<string, unknown>
      >(path, {
        body: {
          price: body.price,
          unit: body.unit,
          message: body.message,
          deliveryDays: body.deliveryDays,
          deliveryKind: body.deliveryKind,
          availableQty: body.availableQty,
          listingId: body.listingId ?? body.supplierProductId,
        },
      });
      return response.data;
    },
    onSuccess: (_data, variables) => {
      toast.success("پیشنهاد قیمت ارسال شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(
          variables.requestId,
          variables.stack ?? stack,
        ),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "ارسال پیشنهاد ناموفق بود"),
  });
};

export const useWithdrawProposal = (stack: SupplyStack = "PRODUCT") => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { proposalId: number; requestId: number }) => {
      const response = await api.post<
        ApiResponse<{ id: number; withdrawn: boolean }>
      >(`${stackPath(stack)}/bids/${payload.proposalId}/withdraw`);
      return response.data;
    },
    onSuccess: (_data, variables) => {
      toast.success("پیشنهاد شما لغو شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(variables.requestId, stack),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "لغو پیشنهاد ناموفق بود"),
  });
};

export const useAcceptProposal = (
  requestId: number,
  stack: SupplyStack = "PRODUCT",
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (proposalId: number) => {
      const response = await api.post<
        ApiResponse<{
          orderId: number;
          contractRef?: string;
          requestId: number;
          proposalId: number;
          remainingQuantity?: number;
          fulfilled?: boolean;
          mode?: "CONTACT_ONLY" | "ESCROW";
          status?: string;
          conversationReady?: boolean;
          paymentRequired?: boolean;
          amounts?: {
            acceptFee: number;
            depositAmount: number;
            initialDue: number;
            contractTotal: number;
            finalDue: number | null;
          } | null;
        }>,
        { bidId: number }
      >(`${stackPath(stack)}/requests/${requestId}/accept-bid`, {
        body: { bidId: proposalId },
      });
      return response.data;
    },
    onSuccess: (data) => {
      if (data?.paymentRequired) {
        toast.success("سفارش ایجاد شد — پرداخت اولیه لازم است");
      } else {
        toast.success(
          data?.fulfilled
            ? "پیشنهاد پذیرفته شد و درخواست تکمیل شد"
            : data?.contractRef
              ? `سفارش ${data.contractRef} ایجاد شد`
              : data?.orderId
                ? `سفارش #${data.orderId} ایجاد شد`
                : "پیشنهاد پذیرفته شد",
        );
      }
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(requestId, stack),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "پذیرش پیشنهاد ناموفق بود"),
  });
};

export const useCancelMarketplaceRequest = (
  requestId: number,
  stack: SupplyStack = "PRODUCT",
) => {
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
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(requestId, stack),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "لغو درخواست ناموفق بود"),
  });
};

export const useDeletePriceInquiry = (
  requestId: number,
  stack: SupplyStack = "PRODUCT",
) => {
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
        const others = ALL_SUPPLY_STACKS.filter((s) => s !== primary);
        for (const other of others) {
          try {
            const response = await tryDelete(other);
            return { data: response.data, stack: other };
          } catch {
            // try next stack
          }
        }
        throw error;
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
    onError: (error: Error) =>
      toast.error(error.message || "حذف استعلام ناموفق بود"),
  });
};

export const useMyMarketplaceOrders = (
  role: "buyer" | "supplier" = "buyer",
  stack?: SupplyStack,
  enabled = true,
) => {
  const query = useQuery({
    queryKey: [...marketplaceKeys.myOrders(), role, stack ?? "ALL"] as const,
    enabled,
    queryFn: async () => {
      const stacks: SupplyStack[] = stack ? [stack] : ALL_SUPPLY_STACKS;
      const pages = await Promise.all(
        stacks.map(async (s) => {
          const response = await api.get<
            ApiResponse<PaginatedPayload<MarketplaceOrder>>
          >(`${stackPath(s)}/orders/mine`, {
            params: { page: 0, limit: 50, role },
          });
          return {
            items: (response.data?.data ?? []).map((row) => ({
              ...row,
              businessKind: row.businessKind ?? s,
              role: row.role ?? (role === "supplier" ? "SUPPLIER" : "BUYER"),
            })),
            total:
              response.data?.pagination?.total ??
              response.data?.data?.length ??
              0,
          };
        }),
      );
      const items = pages
        .flatMap((page) => page.items)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      const total = pages.reduce((sum, page) => sum + page.total, 0);
      return { items, total };
    },
    staleTime: 30_000,
  });

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? items.length;

  return {
    ...query,
    items,
    total,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
  };
};

export const useStartOrderConversation = (
  orderId: number,
  stack: SupplyStack = "PRODUCT",
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.post<ApiResponse<{ publicId: string }>>(
        `${stackPath(stack)}/orders/${orderId}/start-conversation`,
      );
      const publicId = response.data?.publicId;
      if (!publicId) throw new Error("گفتگو ایجاد نشد");
      return publicId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.myOrders() });
      queryClient.invalidateQueries({ queryKey: chatKeys.inbox() });
    },
    onError: (error: Error) =>
      toast.error(error.message || "شروع گفتگو ناموفق بود"),
  });
};

export const useUpdateMarketplaceOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      orderId: number;
      status: "CONFIRMED" | "COMPLETED" | "CANCELLED";
      stack?: SupplyStack;
      cancelReason?: string;
    }) => {
      const status =
        payload.status === "CONFIRMED" ? "COMPLETED" : payload.status;
      if (status !== "COMPLETED" && status !== "CANCELLED") {
        throw new Error("این وضعیت پشتیبانی نمی‌شود");
      }
      const response = await api.patch<
        ApiResponse<MarketplaceOrder>,
        { status: "COMPLETED" | "CANCELLED"; cancelReason?: string }
      >(`${stackPath(payload.stack ?? "PRODUCT")}/orders/${payload.orderId}`, {
        body: {
          status,
          ...(payload.cancelReason
            ? { cancelReason: payload.cancelReason }
            : {}),
        },
      });
      return response.data;
    },
    onSuccess: (_data, variables) => {
      toast.success(
        variables.status === "CANCELLED" ? "سفارش لغو شد" : "سفارش تکمیل شد",
      );
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.myOrders() });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.paymentQuote(
          variables.orderId,
          variables.stack ?? "PRODUCT",
        ),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "به‌روزرسانی سفارش ناموفق بود"),
  });
};

const handlePaymentOutcome = (
  response: ApiResponse<SupplyPaymentOutcome>,
  successMessage: string,
) => {
  const data = response.data;
  if (data?.outcome === "GATEWAY_REDIRECT" && data.gatewayUrl) {
    window.location.assign(data.gatewayUrl);
    return data;
  }
  toast.success(response.message || successMessage);
  return data;
};

export const useSupplyPromotionFees = (enabled = true) => {
  return useQuery({
    queryKey: marketplaceKeys.promotionFees(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplyPromotionFees>>(
        "/product-supply/promotion/fees",
      );
      return response.data;
    },
    staleTime: 60_000,
  });
};

export const usePromoteSupplyRequest = (requestId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: {
      tier: "QUICK" | "PINNED";
      returnPath?: string;
    }) => {
      return api.post<ApiResponse<SupplyPaymentOutcome>, typeof body>(
        `/product-supply/requests/${requestId}/promote`,
        {
          body: {
            ...body,
            returnPath: body.returnPath ?? `/profile/requests/${requestId}`,
          },
        },
      );
    },
    onSuccess: (response) => {
      handlePaymentOutcome(response, "ارتقای درخواست انجام شد");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(requestId, "PRODUCT"),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "ارتقای درخواست ناموفق بود"),
  });
};

export const usePurchaseBidSlots = (requestId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: {
      pack: "PLUS_5" | "UNLIMITED";
      returnPath?: string;
    }) => {
      return api.post<ApiResponse<SupplyPaymentOutcome>, typeof body>(
        `/product-supply/requests/${requestId}/bid-slots`,
        {
          body: {
            ...body,
            returnPath: body.returnPath ?? `/profile/requests/${requestId}`,
          },
        },
      );
    },
    onSuccess: (response) => {
      handlePaymentOutcome(response, "ظرفیت پیشنهاد افزایش یافت");
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.request(requestId, "PRODUCT"),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "خرید ظرفیت ناموفق بود"),
  });
};

export const useRfpCredits = (enabled = true) => {
  return useQuery({
    queryKey: marketplaceKeys.rfpCredits("PRODUCT"),
    enabled,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<
          SupplyRfpQuota & {
            businessId: number;
            packs: Record<string, { credits: number; feeToman: number }>;
          }
        >
      >("/product-supply/rfp-credits");
      return response.data;
    },
    staleTime: 30_000,
    retry: false,
  });
};

export const usePurchaseRfpPack = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: {
      pack: "PACK_20" | "PACK_50" | "PACK_100";
      returnPath?: string;
    }) => {
      return api.post<ApiResponse<SupplyPaymentOutcome>, typeof body>(
        "/product-supply/rfp-credits/packs",
        {
          body: {
            ...body,
            returnPath: body.returnPath ?? "/profile/business",
          },
        },
      );
    },
    onSuccess: (response) => {
      handlePaymentOutcome(response, "بسته سهمیه خریداری شد");
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.rfpCredits("PRODUCT"),
      });
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.incoming("PRODUCT", "PRODUCT"),
      });
    },
    onError: (error: Error) =>
      toast.error(error.message || "خرید بسته سهمیه ناموفق بود"),
  });
};

export const useOrderPaymentQuote = (orderId: number, enabled = true) => {
  return useQuery({
    queryKey: marketplaceKeys.paymentQuote(orderId, "PRODUCT"),
    enabled: enabled && orderId > 0,
    queryFn: async () => {
      const response = await api.get<
        ApiResponse<{
          orderId: number;
          mode: string;
          status: string;
          contractTotal: number;
          acceptFee: number;
          depositAmount: number;
          initialDue: number;
          finalDue: number;
          amountPaidByBuyer: number;
          amountHeld: number;
          platformFeeAmount: number;
        }>
      >(`/product-supply/orders/${orderId}/payment-quote`);
      return response.data;
    },
    staleTime: 10_000,
  });
};

export const usePayOrderInitial = (orderId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (returnPath?: string) => {
      return api.post<
        ApiResponse<SupplyPaymentOutcome>,
        { returnPath?: string }
      >(`/product-supply/orders/${orderId}/pay-initial`, {
        body: { returnPath: returnPath ?? `/profile/orders/${orderId}` },
      });
    },
    onSuccess: (response) => {
      handlePaymentOutcome(response, "پرداخت اولیه انجام شد");
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.paymentQuote(orderId, "PRODUCT"),
      });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) =>
      toast.error(error.message || "پرداخت اولیه ناموفق بود"),
  });
};

export const usePayOrderFinal = (orderId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (returnPath?: string) => {
      return api.post<
        ApiResponse<SupplyPaymentOutcome>,
        { returnPath?: string }
      >(`/product-supply/orders/${orderId}/pay-final`, {
        body: { returnPath: returnPath ?? `/profile/orders/${orderId}` },
      });
    },
    onSuccess: (response) => {
      handlePaymentOutcome(response, "پرداخت نهایی انجام شد");
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.paymentQuote(orderId, "PRODUCT"),
      });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) =>
      toast.error(error.message || "پرداخت نهایی ناموفق بود"),
  });
};

export const useMarkOrderDelivered = (orderId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return api.post<ApiResponse<MarketplaceOrder>>(
        `/product-supply/orders/${orderId}/mark-delivered`,
      );
    },
    onSuccess: (response) => {
      toast.success(response.message || "تحویل ثبت شد");
      queryClient.invalidateQueries({
        queryKey: marketplaceKeys.paymentQuote(orderId, "PRODUCT"),
      });
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.all });
    },
    onError: (error: Error) =>
      toast.error(error.message || "ثبت تحویل ناموفق بود"),
  });
};

export const useLockProductCollateral = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount?: number) => {
      return api.post<
        ApiResponse<{
          businessId: number;
          holdId?: number;
          collateralHeldAmount: number;
          collateralRequired?: number;
          escrowEligible: boolean;
        }>,
        { amount?: number }
      >("/me/business/product/collateral/lock", {
        body: amount != null ? { amount } : {},
      });
    },
    onSuccess: (response) => {
      toast.success(response.message || "وثیقه قفل شد");
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
    onError: (error: Error) =>
      toast.error(error.message || "قفل وثیقه ناموفق بود"),
  });
};
