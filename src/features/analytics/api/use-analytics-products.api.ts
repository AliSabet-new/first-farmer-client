"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  AnalyticsBreakdownItem,
  AnalyticsProductType,
  AnalyticsTopProduct,
} from "@/features/analytics/analytics.types";

type AnalyticsApiResponse = {
  data: {
    datas: Array<{
      categoryId: number;
      name: string;
      count: number;
      amount: number;
      area: number;
    }>;
    totalFilteredProducts: number;
    totalArea: number;
    totalAmount: number;
    grt: AnalyticsTopProduct | null;
  };
};

export type AnalyticsStatsPayload = {
  datas: AnalyticsBreakdownItem[];
  totalFilteredProducts: number;
  totalArea: number;
  totalAmount: number;
  grt: AnalyticsTopProduct | null;
};

type UseAnalyticsProductsParams = {
  provinceId: number | null;
  cityId: number | null;
  productType: AnalyticsProductType;
};

export const useAnalyticsProducts = ({
  provinceId,
  cityId,
  productType,
}: UseAnalyticsProductsParams) => {
  return useQuery({
    queryKey: ["analytics", "owner-products", provinceId, cityId, productType],
    enabled: Boolean(API_URL) && provinceId != null,
    queryFn: async (): Promise<AnalyticsStatsPayload> => {
      if (provinceId == null) {
        return {
          datas: [],
          totalFilteredProducts: 0,
          totalArea: 0,
          totalAmount: 0,
          grt: null,
        };
      }

      const params = new URLSearchParams({
        provinceId: String(provinceId),
        productType,
      });
      if (cityId != null) params.set("cityId", String(cityId));

      const response = await apiRequest<undefined, AnalyticsApiResponse>(
        `${API_URL}/analytics/owner-products?${params.toString()}`,
        "GET",
      );

      const payload = response.data;
      const datas: AnalyticsBreakdownItem[] = (payload?.datas ?? []).map((item) => ({
        categoryId: item.categoryId,
        name: item.name,
        count: item.count,
        amount: item.amount,
        area: item.area,
        value: item.count,
        percent: 0,
      }));

      return {
        datas,
        totalFilteredProducts: payload?.totalFilteredProducts ?? 0,
        totalArea: payload?.totalArea ?? 0,
        totalAmount: payload?.totalAmount ?? 0,
        grt: payload?.grt ?? null,
      };
    },
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });
};
