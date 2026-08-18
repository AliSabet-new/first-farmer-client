"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import {
  appendSupplierApplicationFields,
  appendSupplierMediaFiles,
  type CreateSupplierApplicationPayload,
} from "@/features/businesses/api/use-create-supplier-application.api";
import { supplierApplicationKeys } from "@/features/businesses/api/use-my-supplier-application.api";
import type { ApiResponse, SupplierApplication } from "@/features/businesses/types";

export type UpdateSupplierApplicationPayload = Partial<CreateSupplierApplicationPayload> & {
  applicationId: number;
  keptDocumentPaths?: string[];
  keptGalleryPaths?: string[];
};

export const useUpdateSupplierApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSupplierApplicationPayload) => {
      const formData = new FormData();
      appendSupplierApplicationFields(formData, {
        applicationCategory: payload.applicationCategory,
        displayName: payload.displayName,
        description: payload.description,
        contactPhone: payload.contactPhone || "",
        contactEmail: payload.contactEmail,
        websiteUrl: payload.websiteUrl,
        instagramUrl: payload.instagramUrl,
        telegramUrl: payload.telegramUrl,
        whatsappPhone: payload.whatsappPhone,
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
        coverageNotes: payload.coverageNotes,
        coverageProvinceIds: payload.coverageProvinceIds,
        coverageNationwide: payload.coverageNationwide,
        coverageExport: payload.coverageExport,
        interestTags: payload.interestTags,
        supplierRoles: payload.supplierRoles,
        kindPayload: payload.kindPayload,
        transactionTypes: payload.transactionTypes,
        cooperationTypes: payload.cooperationTypes,
        paymentTerms: payload.paymentTerms,
        activityScopes: payload.activityScopes,
        termsAccepted: payload.termsAccepted,
        videoPublicId: payload.videoPublicId,
      });
      if (payload.keptDocumentPaths) {
        formData.append("keptDocumentPaths", JSON.stringify(payload.keptDocumentPaths));
      }
      appendSupplierMediaFiles(formData, {
        documents: payload.documents,
        gallery: payload.gallery,
        logo: payload.logo,
        cover: payload.cover,
        keptGalleryPaths: payload.keptGalleryPaths,
      });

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
