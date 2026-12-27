import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createListingReview,
  fetchListingReviews,
  type ListingReviewsResource,
} from "@/features/products/api/product-reviews.api";
import { organizeProductReviews } from "@/features/products/api/product-reviews.utils";

export const listingReviewsQueryKey = (
  resource: ListingReviewsResource,
  listingId: number,
) => [resource, listingId, "reviews"] as const;

export const productReviewsQueryKey = (productId: number) =>
  listingReviewsQueryKey("owner-products", productId);

export const useListingReviews = (
  listingId: number,
  resource: ListingReviewsResource = "owner-products",
) => {
  const query = useQuery({
    queryKey: listingReviewsQueryKey(resource, listingId),
    queryFn: async () => {
      const response = await fetchListingReviews(resource, listingId);
      return {
        reviews: organizeProductReviews(response.data.reviews),
        summary: response.data.summary,
      };
    },
    gcTime: Infinity,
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

export const useProductReviews = (productId: number) =>
  useListingReviews(productId, "owner-products");

export const useCreateListingReview = (
  listingId: number,
  resource: ListingReviewsResource = "owner-products",
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      body?: string;
      score?: number;
      replyToId?: number;
    }) => {
      const response = await createListingReview(resource, listingId, payload);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: listingReviewsQueryKey(resource, listingId),
      });
    },
  });
};

export const useCreateProductReview = (productId: number) =>
  useCreateListingReview(productId, "owner-products");
