import { api } from "@/lib/api-client";

import type {
  CreateProductReviewPayload,
  CreateProductReviewResponse,
  ProductReview,
  ProductReviewsResponse,
} from "@/features/products/api/product-reviews.types";

export type ListingReviewsResource =
  | "owner-products"
  | "classified-listings"
  | "product-supply/listings"
  | "inputs-supply/listings"
  | "equipment-supply/listings";

const reviewsPath = (resource: ListingReviewsResource, listingId: number) =>
  `/${resource}/${listingId}/reviews`;

export const fetchListingReviews = (
  resource: ListingReviewsResource,
  listingId: number,
) => api.get<ProductReviewsResponse>(reviewsPath(resource, listingId));

export const createListingReview = (
  resource: ListingReviewsResource,
  listingId: number,
  payload: CreateProductReviewPayload,
) =>
  api.post<CreateProductReviewResponse, CreateProductReviewPayload>(
    reviewsPath(resource, listingId),
    { body: payload },
  );

export const fetchProductReviews = (productId: number) =>
  fetchListingReviews("owner-products", productId);

export const createProductReview = (
  productId: number,
  payload: CreateProductReviewPayload,
) => createListingReview("owner-products", productId, payload);

export type { ProductReview };
