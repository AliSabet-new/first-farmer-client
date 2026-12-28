"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import type { BusinessKind } from "@/features/businesses/business-kind";
import { isBusinessKind } from "@/features/businesses/business-kind";
import type {
  ApiResponse,
  PaginatedPayload,
  SupplierApplication,
  SupplierApplicationCategory,
} from "@/features/businesses/types";

export const supplierApplicationKeys = {
  all: ["supplier-application"] as const,
  mine: (kind?: BusinessKind, applicationId?: number | null) =>
    [...supplierApplicationKeys.all, "mine", kind ?? "latest", applicationId ?? "latest"] as const,
  mineList: () => [...supplierApplicationKeys.all, "mine", "list"] as const,
};

const fetchMinePage = async (kind?: BusinessKind) => {
  const response = await api.get<ApiResponse<PaginatedPayload<SupplierApplication>>>(
    "/business-applications/mine",
    {
      params: {
        page: 0,
        limit: 50,
        kind,
      },
    },
  );
  return response.data?.data ?? [];
};

const pickApplication = (
  rows: SupplierApplication[],
  applicationId?: number | null,
) => {
  if (applicationId != null && applicationId > 0) {
    return rows.find((row) => row.id === applicationId) ?? null;
  }
  const rank = (status: SupplierApplication["status"]) => {
    if (status === "CHANGES_REQUESTED") return 0;
    if (status === "DRAFT") return 1;
    if (status === "REJECTED") return 2;
    if (status === "PENDING") return 3;
    if (status === "APPROVED") return 4;
    return 5;
  };
  return [...rows].sort((a, b) => rank(a.status) - rank(b.status))[0] ?? null;
};

const resolveApplicationKind = (
  categoryOrKind?: SupplierApplicationCategory | BusinessKind,
): BusinessKind | undefined => {
  if (categoryOrKind === "SUPPLIER") return "PRODUCT";
  if (isBusinessKind(categoryOrKind)) return categoryOrKind;
  return undefined;
};

export const useMySupplierApplication = (
  enabled = true,
  categoryOrKind?: SupplierApplicationCategory | BusinessKind,
  applicationId?: number | null,
) => {
  const kind = resolveApplicationKind(categoryOrKind);

  return useQuery({
    queryKey: supplierApplicationKeys.mine(kind, applicationId),
    enabled,
    queryFn: async () => {
      const rows = await fetchMinePage(kind);
      return pickApplication(rows, applicationId);
    },
    staleTime: 30_000,
    retry: false,
  });
};

export const useMySupplierApplicationsList = (enabled = true) => {
  return useQuery({
    queryKey: supplierApplicationKeys.mineList(),
    enabled,
    queryFn: () => fetchMinePage(),
    staleTime: 30_000,
    retry: false,
  });
};

export const useDeleteRejectedSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (applicationId: number) =>
      api.delete<ApiResponse<{ id: number }>>(
        `/business-applications/${applicationId}`,
      ),
    onSuccess: () => {
      toast.success("درخواست ردشده حذف شد");
      void queryClient.invalidateQueries({ queryKey: supplierApplicationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "حذف درخواست ناموفق بود");
    },
  });
};
