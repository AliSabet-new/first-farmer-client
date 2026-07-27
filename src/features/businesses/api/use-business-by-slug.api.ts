"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { normalizeProductFeedItem } from "@/features/products/api/product-feed.utils";
import type {
  ProductFeedApiItem,
  ProductFeedItem,
} from "@/features/products/api/product-feed.types";

import type {
  ApiResponse,
  ApiPagination,
  BusinessProfile,
  BusinessProduct,
  BusinessProductReview,
  BusinessTrustStats,
} from "@/features/businesses/types";

export type BusinessDetail = BusinessProfile & {
  products?: BusinessProduct[];
  stats?: BusinessTrustStats;
  interestTags?: string[];
  recentReviews?: BusinessProductReview[];
};

type OwnerProductsResponse = ApiResponse<{
  data: ProductFeedApiItem[];
  pagination: ApiPagination;
}>;

type EquipmentFeedResponse = ApiResponse<{
  data: NonNullable<BusinessProfile["equipmentOfferings"]>;
  pagination: ApiPagination;
}>;

const fetchOwnerProductsForBusiness = async (input: {
  businessId?: number;
  ownerUserId?: number;
}) => {
  const limit = 50;
  let page = 0;
  let hasNextPage = true;
  const items: ProductFeedApiItem[] = [];
  let total = 0;

  while (hasNextPage) {
    const response = await api.get<OwnerProductsResponse>("/owner-products", {
      params: {
        businessId: input.businessId || undefined,
        userId: input.ownerUserId || undefined,
        ownerUserId: input.ownerUserId || undefined,
        page,
        limit,
      },
    });

    const payload = response.data;
    items.push(...(payload?.data ?? []));
    total = payload?.pagination.total ?? items.length;
    hasNextPage = payload?.pagination.hasNextPage ?? false;
    page += 1;
  }

  return { items, total };
};

export const useBusinessBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["business", slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const response = await api.get<ApiResponse<BusinessDetail>>(`/businesses/${slug}`);
      return response.data;
    },
    staleTime: 60_000,
  });
};

export const useBusinessProductsByOwner = (
  input: {
    businessId?: number;
    ownerUserId?: number;
  },
  enabled = true,
) => {
  const businessId = input.businessId;
  const ownerUserId = input.ownerUserId;
  return useQuery({
    queryKey: ["business", "products", businessId ?? null, ownerUserId ?? null],
    enabled: enabled && ((businessId ?? 0) > 0 || (ownerUserId ?? 0) > 0),
    queryFn: async (): Promise<{ items: ProductFeedItem[]; total: number }> => {
      const { items, total } = await fetchOwnerProductsForBusiness({
        businessId,
        ownerUserId,
      });
      return {
        items: items.map(normalizeProductFeedItem),
        total,
      };
    },
    staleTime: 60_000,
  });
};

export const useBusinessEquipmentByBusiness = (
  businessId: number | undefined,
  enabled = true,
) => {
  return useQuery({
    queryKey: ["business", "equipment", businessId],
    enabled: enabled && (businessId ?? 0) > 0,
    queryFn: async () => {
      const response = await api.get<EquipmentFeedResponse>("/equipment", {
        params: {
          businessId,
          page: 0,
          limit: 50,
          availableOnly: false,
        },
      });

      return {
        items: response.data?.data ?? [],
        total: response.data?.pagination.total ?? 0,
      };
    },
    staleTime: 60_000,
  });
};

type BusinessReviewsResponse = ApiResponse<{
  reviews: BusinessProductReview[];
  summary: { total: number; averageScore: number | null; distribution: Record<number, number> };
}>;

export const fetchBusinessReviews = (businessId: number) =>
  api.get<BusinessReviewsResponse>(`/businesses/${businessId}/reviews`);

export const createBusinessReview = (
  businessId: number,
  payload: { score?: number; body?: string },
) =>
  api.post<ApiResponse<BusinessProductReview>, { score?: number; body?: string }>(
    `/businesses/${businessId}/reviews`,
    { body: payload },
  );

export const useBusinessReviewsByOwner = (
  businessId: number | undefined,
  enabled = true,
) => {
  return useQuery({
    queryKey: ["business", "reviews", businessId],
    enabled: enabled && (businessId ?? 0) > 0,
    queryFn: async () => {
      const response = await fetchBusinessReviews(businessId!);
      const data = response.data;
      return {
        reviews: data?.reviews ?? [],
        stats: {
          reviewsCount: data?.summary.total ?? 0,
          averageScore: data?.summary.averageScore ?? null,
          distribution: data?.summary.distribution ?? {},
        },
      };
    },
    staleTime: 60_000,
  });
};

export const useCreateBusinessReview = (businessId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { score?: number; body?: string }) =>
      createBusinessReview(businessId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["business", "reviews", businessId] });
    },
  });
};
