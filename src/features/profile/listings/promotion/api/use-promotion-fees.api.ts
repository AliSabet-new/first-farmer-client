"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { PromotionFeesData } from "@/features/profile/listings/manage/listing-manage.types";

type PromotionFeesResponse = {
  status: string;
  message: string;
  data: PromotionFeesData;
};

export const usePromotionFees = () => {
  return useQuery({
    queryKey: ["listing-promotions", "fees"],
    queryFn: async () => {
      const response = await api.get<PromotionFeesResponse>("/listing-promotions/fees");
      return response.data;
    },
    staleTime: 5 * 60_000,
  });
};
