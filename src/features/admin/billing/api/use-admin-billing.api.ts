"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import type { ApiResponse, PaginatedPayload } from "@/features/admin/api/admin.types";

const BASE = "/admin/billing";

export type BillingUser = {
  userId: number;
  userPhone: string;
  userFirstName?: string | null;
  userLastName?: string | null;
};

export type BillingPayment = BillingUser & {
  id: number;
  publicId: string;
  purpose: string;
  status: string;
  fulfillmentStatus: string;
  amount: number;
  refNum?: string | null;
  rrn?: string | null;
  failureReason?: string | null;
  paidAt?: string | null;
  createdAt?: string;
  gateway?: string;
  resNum?: string;
  traceNo?: string | null;
  metadata?: unknown;
  expiresAt?: string | null;
  fulfilledAt?: string | null;
};

export type BillingTransaction = BillingUser & {
  id: number;
  type: string;
  status: string;
  amount: number;
  balanceAfter?: number | null;
  bonusAfter?: number | null;
  heldAfter?: number | null;
  referenceCode?: string | null;
  referenceType?: string | null;
  referenceId?: string | null;
  description?: string | null;
  processedAt?: string | null;
  createdAt?: string;
};

export type BillingHold = BillingUser & {
  id: number;
  amount: number;
  reason: string;
  status: string;
  referenceType?: string | null;
  referenceId?: string | null;
  description?: string | null;
  releasedAt?: string | null;
  forfeitedAt?: string | null;
  createdAt?: string;
};

export type BillingInvoice = BillingUser & {
  id: number;
  publicId: string;
  status: string;
  sourceType: string;
  sourceId?: string | null;
  amount: number;
  title: string;
  description?: string | null;
  lineItems?: { label: string; amount: number }[] | null;
  metadata?: unknown;
  currencyCode?: string;
  issuedAt?: string;
  voidedAt?: string | null;
  issuedByAdminId?: number | null;
};

export type BillingOverview = {
  from: string;
  to: string;
  payments: {
    count: number;
    paidCount: number;
    paidAmount: number;
    pendingCount: number;
    successRate: number;
    failedFulfillment: number;
  };
  ledger: { deposits: number; purchases: number; withdrawals: number; bonuses: number };
  wallets: { cash: number; bonusLiability: number; held: number; debt: number; lockedCount: number };
  holds: { activeCount: number; activeAmount: number };
  alerts: { failedPayments: BillingPayment[] };
};

type ListParams = Record<string, string | number | undefined>;

const list = <T>(path: string, params: ListParams) =>
  api.get<ApiResponse<PaginatedPayload<T>>>(`${BASE}/${path}`, { params });

export const useBillingOverview = () =>
  useQuery({
    queryKey: ["admin", "billing", "overview"],
    queryFn: async () => (await api.get<ApiResponse<BillingOverview>>(`${BASE}/overview`)).data,
  });

export const useBillingPayments = (params: ListParams) =>
  useQuery({
    queryKey: ["admin", "billing", "payments", params],
    queryFn: async () => (await list<BillingPayment>("payments", params)).data,
  });

export const useBillingPayment = (id: number | null) =>
  useQuery({
    queryKey: ["admin", "billing", "payments", id],
    enabled: id != null,
    queryFn: async () => (await api.get<ApiResponse<BillingPayment>>(`${BASE}/payments/${id}`)).data,
  });

export const useBillingTransactions = (params: ListParams) =>
  useQuery({
    queryKey: ["admin", "billing", "transactions", params],
    queryFn: async () => (await list<BillingTransaction>("transactions", params)).data,
  });

export const useBillingTransaction = (id: number | null) =>
  useQuery({
    queryKey: ["admin", "billing", "transactions", id],
    enabled: id != null,
    queryFn: async () => (await api.get<ApiResponse<BillingTransaction>>(`${BASE}/transactions/${id}`)).data,
  });

export const useBillingHolds = (params: ListParams) =>
  useQuery({
    queryKey: ["admin", "billing", "holds", params],
    queryFn: async () => (await list<BillingHold>("holds", params)).data,
  });

export const useBillingInvoices = (params: ListParams) =>
  useQuery({
    queryKey: ["admin", "billing", "invoices", params],
    queryFn: async () => (await list<BillingInvoice>("invoices", params)).data,
  });

export const useBillingInvoice = (id: number | null) =>
  useQuery({
    queryKey: ["admin", "billing", "invoices", id],
    enabled: id != null,
    queryFn: async () => (await api.get<ApiResponse<BillingInvoice>>(`${BASE}/invoices/${id}`)).data,
  });

const invalidateBilling = async (queryClient: ReturnType<typeof useQueryClient>) => {
  await queryClient.invalidateQueries({ queryKey: ["admin", "billing"] });
};

export const useRetryBillingPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.post<ApiResponse<BillingPayment>>(`${BASE}/payments/${id}/retry-fulfill`),
    onSuccess: async () => {
      toast.success("تکمیل پرداخت دوباره انجام شد.");
      await invalidateBilling(queryClient);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "تکمیل دوباره ناموفق بود"),
  });
};

export const useAdjustBillingWallet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { userId: number; amount: number; direction: "credit" | "debit"; description?: string }) =>
      api.post(`${BASE}/wallets/${input.userId}/adjust`, {
        body: { amount: input.amount, direction: input.direction, description: input.description },
      }),
    onSuccess: async () => {
      toast.success("کیف پول به‌روزرسانی شد.");
      await invalidateBilling(queryClient);
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "تغییر کیف پول ناموفق بود"),
  });
};

export const useResolveBillingHold = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: number; action: "release" | "forfeit"; description?: string }) =>
      api.post(`${BASE}/holds/${input.id}/${input.action}`, { body: { description: input.description } }),
    onSuccess: async (_res, vars) => {
      toast.success(vars.action === "release" ? "وجه آزاد شد." : "وجه ضبط شد.");
      await invalidateBilling(queryClient);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "عملیات وجه بلوکه ناموفق بود"),
  });
};

export const useIssueBillingInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      sourceType: "PAYMENT" | "WALLET_PURCHASE" | "MANUAL";
      sourceId?: string;
      userId?: number;
      amount?: number;
      title?: string;
      description?: string;
    }) => api.post<ApiResponse<BillingInvoice>>(`${BASE}/invoices/issue`, { body }),
    onSuccess: async () => {
      toast.success("صورتحساب صادر شد.");
      await invalidateBilling(queryClient);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "صدور صورتحساب ناموفق بود"),
  });
};

export const useVoidBillingInvoice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.post(`${BASE}/invoices/${id}/void`),
    onSuccess: async () => {
      toast.success("صورتحساب باطل شد.");
      await invalidateBilling(queryClient);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "ابطال صورتحساب ناموفق بود"),
  });
};
