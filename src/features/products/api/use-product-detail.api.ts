"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { useClassifiedCategories } from "@/features/ads/api/use-classified-categories.api";
import { normalizeProductDetail } from "@/features/products/api/product-detail.utils";
import type { ProductDetailApiResponse } from "@/features/products/api/product-detail.types";

export const useProductDetail = (productId: number | null) => {
  const { data: categories = [] } = useClassifiedCategories("OWNER_PRODUCT");

  const query = useQuery({
    queryKey: ["product-detail", productId],
    enabled: productId != null && Number.isFinite(productId),
    queryFn: async () => {
      if (!API_URL || productId == null) {
        throw new Error("محصول یافت نشد");
      }

      const response = await apiRequest<undefined, ProductDetailApiResponse>(
        `${API_URL}/owner-products/${productId}`,
        "GET",
      );

      return response.data;
    },
    staleTime: 60_000,
    retry: false,
  });

  const product = useMemo(() => {
    if (!query.data) return null;

    const categoryName =
      query.data.categoryId != null
        ? categories.find((category) => category.id === query.data.categoryId)?.name ?? null
        : null;

    return normalizeProductDetail(query.data, categoryName);
  }, [query.data, categories]);

  return {
    ...query,
    product,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};
