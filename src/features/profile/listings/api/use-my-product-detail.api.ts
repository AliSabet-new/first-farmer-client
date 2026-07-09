"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";
import type { MyProductDetailApiItem } from "@/features/profile/listings/manage/listing-manage.types";
import { normalizeMyProductManageDetail } from "@/features/profile/listings/manage/listing-manage.utils";

type MyProductDetailResponse = {
  status: string;
  message: string;
  data: MyProductDetailApiItem;
};

export const useMyProductDetailRaw = (productId: number) => {
  return useQuery({
    queryKey: ["profile", "my-product", productId],
    enabled: productId > 0,
    queryFn: async () => {
      const response = await api.get<MyProductDetailResponse>(`/owner-products/mine/${productId}`);
      return response.data;
    },
    staleTime: 30_000,
  });
};

export const useMyProductDetail = (productId: number) => {
  const { data: categories = [] } = useClassifiedCategories("OWNER_PRODUCT");
  const query = useMyProductDetailRaw(productId);

  const detail = useMemo(() => {
    if (!query.data) return undefined;

    const categoryName =
      query.data.categoryId != null
        ? categories.find((category) => category.id === query.data.categoryId)?.name ?? null
        : null;

    return normalizeMyProductManageDetail(query.data, categoryName);
  }, [query.data, categories]);

  return {
    ...query,
    data: detail,
  };
};
