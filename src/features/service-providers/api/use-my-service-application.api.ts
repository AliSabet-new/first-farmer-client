"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type {
  ApiResponse,
  PaginatedPayload,
  SupplierApplication,
} from "@/features/businesses/types";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";
import { isServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

const fetchMineServiceApps = async () => {
  const response = await api.get<
    ApiResponse<PaginatedPayload<SupplierApplication>>
  >("/service-applications/mine", {
    params: { page: 0, limit: 50 },
  });
  return response.data?.data ?? [];
};

const applicationCategory = (
  row: SupplierApplication,
): ServiceCategoryPhase0 | null => {
  const categories = (row.kindPayload as { categories?: unknown } | null)
    ?.categories;
  if (!Array.isArray(categories) || categories.length === 0) return null;
  const first = String(categories[0]);
  return isServiceCategoryPhase0(first) ? first : null;
};

const pickApplication = (
  rows: SupplierApplication[],
  category: ServiceCategoryPhase0,
  applicationId?: number | null,
) => {
  const filtered = rows.filter((row) => {
    if (applicationId != null && applicationId > 0) {
      return row.id === applicationId;
    }
    return applicationCategory(row) === category;
  });

  if (applicationId != null && applicationId > 0) {
    return filtered[0] ?? rows.find((row) => row.id === applicationId) ?? null;
  }

  const rank = (status: SupplierApplication["status"]) => {
    if (status === "CHANGES_REQUESTED") return 0;
    if (status === "DRAFT") return 1;
    if (status === "REJECTED") return 2;
    if (status === "PENDING") return 3;
    if (status === "APPROVED") return 4;
    return 5;
  };
  return [...filtered].sort((a, b) => rank(a.status) - rank(b.status))[0] ?? null;
};

export const useMyServiceApplicationsList = (enabled = true) =>
  useQuery({
    queryKey: [...supplierApplicationKeys.all, "service", "list"],
    enabled,
    queryFn: fetchMineServiceApps,
    staleTime: 30_000,
    retry: false,
  });

export const useDeleteRejectedServiceApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (applicationId: number) =>
      api.delete<ApiResponse<{ id: number }>>(
        `/service-applications/${applicationId}`,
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

export const useMyServiceApplication = (
  category: ServiceCategoryPhase0,
  enabled = true,
  applicationId?: number | null,
) =>
  useQuery({
    queryKey: [
      ...supplierApplicationKeys.all,
      "service",
      category,
      applicationId ?? "latest",
    ],
    enabled,
    queryFn: async () => {
      const rows = await fetchMineServiceApps();
      return pickApplication(rows, category, applicationId);
    },
    staleTime: 30_000,
    retry: false,
  });
