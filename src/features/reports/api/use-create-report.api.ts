"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import type { CreateReportApiResponse, CreateReportPayload } from "@/features/reports/api/report.types";

export const useCreateReport = () =>
  useMutation({
    mutationFn: async (payload: CreateReportPayload) => {
      const response = await api.post<CreateReportApiResponse, CreateReportPayload>("/reports", {
        body: payload,
      });
      if (response.status !== "success" || !response.data) {
        throw new Error(response.message || "ثبت گزارش ناموفق بود.");
      }
      return response.data;
    },
    onSuccess: () => {
      toast.success("گزارش شما ثبت شد. تیم پشتیبانی بررسی می‌کند.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "خطا در ارسال گزارش");
    },
  });
