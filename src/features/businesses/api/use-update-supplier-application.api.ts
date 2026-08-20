"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";

import {
  appendBusinessApplicationFields,
  appendSupplierMediaFiles,
  type CreateSupplierApplicationPayload,
} from "@/features/businesses/api/use-create-supplier-application.api";
import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export type UpdateSupplierApplicationPayload = CreateSupplierApplicationPayload & {
  applicationId: number;
};

export const useUpdateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendBusinessApplicationFields(formData, payload);
      appendSupplierMediaFiles(formData, payload);

      const updated = await apiForm.patch<ApiResponse<SupplierApplication>>(
        `/business-applications/${payload.applicationId}`,
        { body: formData },
      );
      if (payload.termsAccepted) {
        const submitted = await api.post<ApiResponse<SupplierApplication>, { termsAccepted: boolean }>(
          `/business-applications/${payload.applicationId}/submit`,
          { body: { termsAccepted: true } },
        );
        return { ...updated, data: submitted.data ?? updated.data };
      }
      return updated;
    },
    onSuccess: () => {
      toast.success("درخواست به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: supplierApplicationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "به‌روزرسانی ناموفق بود");
    },
  });
};
