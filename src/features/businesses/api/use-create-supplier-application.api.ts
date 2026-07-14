"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export type CreateSupplierApplicationPayload = {
  description?: string;
  contactPhone: string;
  provinceId: number;
  cityId: number;
  capacityNotes?: string;
  coverageNotes?: string;
  interestTags?: string[];
  documents: File[];
};

export const useCreateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSupplierApplicationPayload) => {
      const formData = new FormData();
      if (payload.description) formData.append("description", payload.description);
      formData.append("contactPhone", payload.contactPhone);
      formData.append("provinceId", String(payload.provinceId));
      formData.append("cityId", String(payload.cityId));
      if (payload.capacityNotes) formData.append("capacityNotes", payload.capacityNotes);
      if (payload.coverageNotes) formData.append("coverageNotes", payload.coverageNotes);
      if (payload.interestTags?.length) {
        formData.append("interestTags", JSON.stringify(payload.interestTags));
      }
      for (const file of payload.documents) {
        formData.append("documents", file);
      }

      return apiForm.post<ApiResponse<SupplierApplication>>("/supplier-applications", {
        body: formData,
      });
    },
    onSuccess: () => {
      toast.success("درخواست تأمین‌کننده با موفقیت ثبت شد");
      queryClient.invalidateQueries({ queryKey: supplierApplicationKeys.all });
    },
    onError: (error: Error) => {
      toast.error(error.message || "ثبت درخواست ناموفق بود");
    },
  });
};
