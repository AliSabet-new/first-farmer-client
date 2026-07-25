"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse } from "@/features/businesses/types";
import type { SupplierTrustVerification } from "@/features/trust/trust.types";

export const supplierTrustKeys = {
  all: ["supplier-trust"] as const,
  mine: (businessId: number) => [...supplierTrustKeys.all, "mine", businessId] as const,
};

export const useSupplierTrustVerification = (businessId: number, enabled = true) => {
  return useQuery({
    queryKey: supplierTrustKeys.mine(businessId),
    enabled: enabled && businessId > 0,
    queryFn: async () => {
      const response = await api.get<ApiResponse<SupplierTrustVerification | null>>(
        `/businesses/me/${businessId}/trust-verification`,
      );
      return response.data ?? null;
    },
    staleTime: 15_000,
    retry: false,
  });
};

export type CreateSupplierTrustPayload = {
  photo: File;
  nationalId: string;
};

export const useCreateSupplierTrustVerification = (businessId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSupplierTrustPayload) => {
      const formData = new FormData();
      formData.append("photo", payload.photo);
      formData.append("nationalId", payload.nationalId);

      return apiForm.post<ApiResponse<SupplierTrustVerification>>(
        `/businesses/me/${businessId}/trust-verification`,
        { body: formData },
      );
    },
    onSuccess: () => {
      toast.success("درخواست احراز هویت ثبت شد");
      void queryClient.invalidateQueries({ queryKey: supplierTrustKeys.mine(businessId) });
      void queryClient.invalidateQueries({ queryKey: businessKeys.mineDetail(businessId) });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت درخواست ناموفق بود");
    },
  });
};
