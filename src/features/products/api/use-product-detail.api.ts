"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import { findCategoryInTree } from "@/features/category/category-attribute-fields.utils";
import { normalizeProductDetail } from "@/features/products/api/product-detail.utils";
import type { ProductDetailApiResponse } from "@/features/products/api/product-detail.types";
import { useProductCategories } from "@/features/products/create/api/use-product-categories.api";

export const useProductDetail = (productId: number | null) => {
  const { data: categories = [] } = useProductCategories("OWNER_PRODUCT");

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
    gcTime: Infinity,
    retry: false,
  });

  const product = useMemo(() => {
    if (!query.data) return null;

    const category =
      query.data.categoryId != null
        ? findCategoryInTree(categories, query.data.categoryId)
        : null;

    return normalizeProductDetail(query.data, category, categories);
  }, [query.data, categories]);

  return {
    ...query,
    product,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};
