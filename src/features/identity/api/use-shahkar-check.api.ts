"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

export type ShahkarCheckResult = {
  matched: boolean;
  nationalId: string;
  mobile: string;
  provider: string;
  message?: string;
};

type ApiEnvelope<T> = {
  status?: string;
  message?: string;
  data?: T;
};

export const checkShahkar = async (nationalId: string) => {
  const response = await api.post<ApiEnvelope<ShahkarCheckResult>, { nationalId: string }>(
    "/identity/shahkar-check",
    { body: { nationalId } },
  );
  return response.data?.data ?? response.data;
};

/** Blocks apply identity step until national ID matches the account phone. */
export const useShahkarCheck = () =>
  useMutation({
    mutationFn: async (nationalId: string) => {
      const data = await checkShahkar(nationalId);
      if (!data || typeof data !== "object" || !("matched" in data) || !data.matched) {
        throw new Error("کد ملی با شماره موبایل حساب مطابقت ندارد.");
      }
      return data as ShahkarCheckResult;
    },
    onError: (error: Error) => {
      toast.error(error.message || "استعلام کد ملی ناموفق بود");
    },
  });
