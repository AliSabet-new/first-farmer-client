import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  CreateProductReviewPayload,
  CreateProductReviewResponse,
  ProductReview,
  ProductReviewsResponse,
} from "@/features/products/api/product-reviews.types";

export type ListingReviewsResource = "owner-products" | "classified-listings";

const reviewsPath = (resource: ListingReviewsResource, listingId: number) =>
  `${API_URL}/${resource}/${listingId}/reviews`;

export const fetchListingReviews = (resource: ListingReviewsResource, listingId: number) =>
  apiRequest<undefined, ProductReviewsResponse>(reviewsPath(resource, listingId), "GET");

export const createListingReview = (
  token: string,
  resource: ListingReviewsResource,
  listingId: number,
  payload: CreateProductReviewPayload,
) =>
  apiRequest<CreateProductReviewPayload, CreateProductReviewResponse>(
    reviewsPath(resource, listingId),
    "POST",
    payload,
    { Authorization: `Bearer ${token}` },
  );

export const fetchProductReviews = (productId: number) =>
  fetchListingReviews("owner-products", productId);

export const createProductReview = (
  token: string,
  productId: number,
  payload: CreateProductReviewPayload,
) => createListingReview(token, "owner-products", productId, payload);

export type { ProductReview };
