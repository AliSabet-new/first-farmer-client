"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import type {
  SupplierTrustSummary,
  SupplierTrustVerification,
} from "@/features/trust/trust.types";

type ApiSuccess<T> = { success: true; data: T; message?: string };

export const useSupplierTrustSummary = (businessId: number, enabled = true) =>
  useQuery({
    queryKey: ["businesses", "me", businessId, "trust"],
    enabled: enabled && businessId > 0,
    queryFn: async () => {
      const res = await api.get<ApiSuccess<SupplierTrustSummary>>(
        `/businesses/me/${businessId}/trust`,
      );
      return res.data;
    },
  });

/** @deprecated use useSupplierTrustSummary */
export const useSupplierTrustVerification = (businessId: number, enabled = true) =>
  useQuery({
    queryKey: ["businesses", "me", businessId, "trust-verification"],
    enabled: enabled && businessId > 0,
    queryFn: async () => {
      const res = await api.get<ApiSuccess<SupplierTrustVerification | null>>(
        `/businesses/me/${businessId}/trust-verification`,
      );
      return res.data;
    },
  });

export const useCreateSpecialtyVerification = (businessId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      specialtyProfile: Record<string, unknown>;
      offeredServices?: string[];
      social?: {
        instagram?: string;
        telegram?: string;
        whatsapp?: string;
        website?: string;
      };
      nationalId: string;
      fatherName: string;
      referralCode?: string;
      documents?: File[];
      documentKinds?: string[];
      gallery?: File[];
      logo?: File | null;
      cover?: File | null;
      keptGalleryPaths?: string[];
      videoPublicId?: string;
    }) => {
      const form = new FormData();
      form.append("specialtyProfile", JSON.stringify(input.specialtyProfile));
      form.append("offeredServices", JSON.stringify(input.offeredServices ?? []));
      form.append("nationalId", input.nationalId);
      form.append("fatherName", input.fatherName);
      if (input.referralCode?.trim()) form.append("referralCode", input.referralCode.trim());
      if (input.social) form.append("social", JSON.stringify(input.social));
      if (input.documentKinds?.length) {
        form.append("documentKinds", JSON.stringify(input.documentKinds));
      }
      if (input.videoPublicId) form.append("videoPublicId", input.videoPublicId);
      if (input.keptGalleryPaths) {
        form.append("keptGalleryPaths", JSON.stringify(input.keptGalleryPaths));
      }
      for (const file of input.documents ?? []) form.append("documents", file);
      for (const file of input.gallery ?? []) form.append("gallery", file);
      if (input.logo) form.append("logo", input.logo);
      if (input.cover) form.append("cover", input.cover);
      const res = await apiForm.post<ApiSuccess<SupplierTrustVerification>>(
        `/businesses/me/${businessId}/specialty-verification`,
        { body: form },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("درخواست تکمیل اطلاعات برای بررسی ارسال شد");
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId] });
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId, "trust"] });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال ناموفق بود"),
  });
};

export const useCreateSupplierTrustVerification = (businessId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      nationalId: string;
      idCard: File;
      selfie: File;
      documents?: File[];
      documentKinds?: string[];
    }) => {
      const form = new FormData();
      form.append("nationalId", input.nationalId);
      form.append("idCard", input.idCard);
      form.append("selfie", input.selfie);
      if (input.documentKinds?.length) {
        form.append("documentKinds", JSON.stringify(input.documentKinds));
      }
      for (const file of input.documents ?? []) {
        form.append("documents", file);
      }
      const res = await apiForm.post<ApiSuccess<SupplierTrustVerification>>(
        `/businesses/me/${businessId}/trust-verification`,
        { body: form },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("درخواست احراز هویت پیشرفته ثبت شد");
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId] });
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId, "trust"] });
      void queryClient.invalidateQueries({
        queryKey: ["businesses", "me", businessId, "trust-verification"],
      });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال ناموفق بود"),
  });
};

export const useCreateFeaturedRequest = (businessId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { note?: string }) => {
      const res = await api.post<ApiSuccess<SupplierTrustVerification>, { note?: string }>(
        `/businesses/me/${businessId}/featured-request`,
        { body: input },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("درخواست ارزیابی منتخب ثبت شد");
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId, "trust"] });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال ناموفق بود"),
  });
};
