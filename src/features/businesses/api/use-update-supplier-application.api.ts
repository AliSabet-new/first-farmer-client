"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export type UpdateSupplierApplicationPayload = {
  description?: string;
  contactPhone?: string;
  provinceId?: number;
  cityId?: number;
  capacityNotes?: string;
  coverageNotes?: string;
  interestTags?: string[];
  documents?: File[];
  keptDocumentPaths?: string[];
};

export const useUpdateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSupplierApplicationPayload) => {
      const formData = new FormData();
      if (payload.description) formData.append("description", payload.description);
      if (payload.contactPhone) formData.append("contactPhone", payload.contactPhone);
      if (payload.provinceId) formData.append("provinceId", String(payload.provinceId));
      if (payload.cityId) formData.append("cityId", String(payload.cityId));
      if (payload.capacityNotes) formData.append("capacityNotes", payload.capacityNotes);
      if (payload.coverageNotes) formData.append("coverageNotes", payload.coverageNotes);
      if (payload.interestTags?.length) {
        formData.append("interestTags", JSON.stringify(payload.interestTags));
      }
      if (payload.keptDocumentPaths?.length) {
        formData.append("keptDocumentPaths", JSON.stringify(payload.keptDocumentPaths));
      }
      if (payload.documents?.length) {
        for (const file of payload.documents) {
          formData.append("documents", file);
        }
      }

      return apiForm.patch<ApiResponse<SupplierApplication>>("/supplier-applications/mine", {
        body: formData,
      });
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
