"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import type {
  SupplierTrustSummary,
  SupplierTrustVerification,
} from "@/features/trust/trust.types";

type ApiSuccess<T> = { success: true; data: T; message?: string };

const trustBase = (businessId: number) => `/me/business/${businessId}`;

export const useSupplierTrustSummary = (businessId: number, enabled = true) =>
  useQuery({
    queryKey: ["businesses", "me", businessId, "trust"],
    enabled: enabled && businessId > 0,
    queryFn: async () => {
      const res = await api.get<ApiSuccess<SupplierTrustSummary>>(
        `${trustBase(businessId)}/trust`,
      );
      return res.data;
    },
  });

export const useCreateSpecialtyVerification = (businessId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      specialtyProfile?: Record<string, unknown>;
      nationalId: string;
      fatherName: string;
      referralCode?: string;
      note?: string;
      documents: File[];
      documentKinds?: string[];
    }) => {
      const form = new FormData();
      if (input.specialtyProfile) {
        form.append("specialtyProfile", JSON.stringify(input.specialtyProfile));
      }
      form.append("nationalId", input.nationalId);
      form.append("fatherName", input.fatherName);
      if (input.referralCode?.trim()) form.append("referralCode", input.referralCode.trim());
      if (input.note?.trim()) form.append("note", input.note.trim());
      if (input.documentKinds?.length) {
        form.append("documentKinds", JSON.stringify(input.documentKinds));
      }
      for (const file of input.documents) form.append("documents", file);
      const res = await apiForm.post<ApiSuccess<SupplierTrustVerification>>(
        `${trustBase(businessId)}/specialty-verification`,
        { body: form },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("درخواست تکمیل اطلاعات برای بررسی ارسال شد");
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me"] });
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
        `${trustBase(businessId)}/trust-verification`,
        { body: form },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("درخواست احراز هویت پیشرفته ثبت شد");
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me", businessId, "trust"] });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال ناموفق بود"),
  });
};

export const useCreateFeaturedRequest = (businessId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { note?: string }) => {
      const res = await api.post<ApiSuccess<SupplierTrustVerification>, { note?: string }>(
        `${trustBase(businessId)}/featured-request`,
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
