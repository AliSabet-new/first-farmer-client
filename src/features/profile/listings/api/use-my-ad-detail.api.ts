"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";
import type { MyAdDetailApiItem } from "@/features/profile/listings/manage/listing-manage.types";
import { normalizeMyAdManageDetail } from "@/features/profile/listings/manage/listing-manage.utils";

type MyAdDetailResponse = {
  status: string;
  message: string;
  data: MyAdDetailApiItem;
};

export const useMyAdDetailRaw = (adId: number) => {
  return useQuery({
    queryKey: ["profile", "my-ad", adId],
    enabled: adId > 0,
    queryFn: async () => {
      const response = await api.get<MyAdDetailResponse>(`/classified-listings/mine/${adId}`);
      return response.data;
    },
    staleTime: 30_000,
  });
};

export const useMyAdDetail = (adId: number) => {
  const { data: categories = [] } = useClassifiedCategories();
  const query = useMyAdDetailRaw(adId);

  const detail = useMemo(() => {
    if (!query.data) return undefined;

    const categoryName =
      query.data.categoryId != null
        ? categories.find((category) => category.id === query.data.categoryId)?.name ?? null
        : null;

    return normalizeMyAdManageDetail(query.data, categoryName);
  }, [query.data, categories]);

  return {
    ...query,
    data: detail,
  };
};
