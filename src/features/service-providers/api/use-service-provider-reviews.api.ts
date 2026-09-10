"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { ApiResponse } from "@/features/businesses/types";
import type {
  CreateProductReviewPayload,
  ProductReview,
  ProductReviewSummary,
} from "@/features/products/api/product-reviews.types";
import { organizeProductReviews } from "@/features/products/api/product-reviews.utils";

type ServiceProviderReviewsPayload = {
  reviews: ProductReview[];
  summary: ProductReviewSummary;
};

export const serviceProviderReviewsQueryKey = (slug: string) =>
  ["service-providers", slug, "reviews"] as const;

const reviewsPath = (slug: string) =>
  `/service-providers/${encodeURIComponent(slug)}/reviews`;

export const useServiceProviderReviews = (slug: string, enabled = true) => {
  const query = useQuery({
    queryKey: serviceProviderReviewsQueryKey(slug),
    enabled: enabled && Boolean(slug),
    queryFn: async () => {
      const response =
        await api.get<ApiResponse<ServiceProviderReviewsPayload>>(
          reviewsPath(slug),
        );
      const payload = response.data;
      return {
        reviews: organizeProductReviews(payload?.reviews ?? []),
        summary: payload?.summary ?? {
          total: 0,
          averageScore: null,
          distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        },
      };
    },
    staleTime: 30_000,
  });

  return {
    reviews: query.data?.reviews ?? [],
    summary: query.data?.summary ?? {
      total: 0,
      averageScore: null,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    },
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};

export const useCreateServiceProviderReview = (slug: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateProductReviewPayload) => {
      const response = await api.post<
        ApiResponse<ProductReview>,
        CreateProductReviewPayload
      >(reviewsPath(slug), { body: payload });
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: serviceProviderReviewsQueryKey(slug),
      });
    },
  });
};
