"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import {
  appendSupplierApplicationFields,
  type CreateSupplierApplicationPayload,
} from "@/features/businesses/api/use-create-supplier-application.api";
import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export type UpdateSupplierApplicationPayload = Partial<CreateSupplierApplicationPayload> & {
  applicationId: number;
  keptDocumentPaths?: string[];
};

export const useUpdateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendSupplierApplicationFields(formData, {
        applicationCategory: payload.applicationCategory,
        description: payload.description,
        contactPhone: payload.contactPhone || "",
        contactEmail: payload.contactEmail,
        websiteUrl: payload.websiteUrl,
        instagramUrl: payload.instagramUrl,
        telegramUrl: payload.telegramUrl,
        addressLine: payload.addressLine,
        latitude: payload.latitude,
        longitude: payload.longitude,
        serviceRadiusKm: payload.serviceRadiusKm,
        operatingHours: payload.operatingHours,
        offeredServices: payload.offeredServices,
        yearsOfExperience: payload.yearsOfExperience,
        licensesNotes: payload.licensesNotes,
        insuranceNotes: payload.insuranceNotes,
        equipmentCapabilities: payload.equipmentCapabilities,
        provinceId: payload.provinceId || 0,
        cityId: payload.cityId || 0,
        capacityNotes: payload.capacityNotes,
        coverageNotes: payload.coverageNotes,
        interestTags: payload.interestTags,
      });
      if (payload.keptDocumentPaths?.length) {
        formData.append("keptDocumentPaths", JSON.stringify(payload.keptDocumentPaths));
      }
      if (payload.documents?.length) {
        for (const file of payload.documents) {
          formData.append("documents", file);
        }
      }

      return apiForm.patch<ApiResponse<SupplierApplication>>(
        `/supplier-applications/mine/${payload.applicationId}`,
        { body: formData },
      );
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
