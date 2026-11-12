"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, apiForm } from "@/lib/api-client";
import type {
  ServiceTrustSummary,
  ServiceTrustVerification,
} from "@/features/trust/trust.types";

type ApiSuccess<T> = { success: true; data: T; message?: string };

export const useServiceTrustSummary = (enabled = true) =>
  useQuery({
    queryKey: ["service", "me", "trust"],
    enabled,
    queryFn: async () => {
      const res = await api.get<ApiSuccess<ServiceTrustSummary>>("/me/service/trust");
      return res.data;
    },
  });

export const useCreateServiceSpecialtyVerification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      specialtyProfile?: Record<string, unknown>;
      nationalId: string;
      fatherName?: string;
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
      if (input.fatherName?.trim()) form.append("fatherName", input.fatherName.trim());
      if (input.referralCode?.trim()) form.append("referralCode", input.referralCode.trim());
      if (input.note?.trim()) form.append("note", input.note.trim());
      if (input.documentKinds?.length) {
        form.append("documentKinds", JSON.stringify(input.documentKinds));
      }
      for (const file of input.documents) form.append("documents", file);
      const res = await apiForm.post<ApiSuccess<ServiceTrustVerification>>(
        "/me/service/specialty-verification",
        { body: form },
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("درخواست تکمیل اطلاعات برای بررسی ارسال شد");
      void queryClient.invalidateQueries({ queryKey: ["businesses", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["service", "me", "trust"] });
    },
    onError: (error: Error) => toast.error(error.message || "ارسال ناموفق بود"),
  });
};
