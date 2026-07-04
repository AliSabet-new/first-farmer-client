"use client";

import { useRef, useState } from "react";

import type { ListingReviewsResource } from "@/features/products/api/product-reviews.api";
import { useListingReviews } from "@/features/products/api/use-product-reviews.api";
import { ProductReviewCarousel } from "@/features/products/components/product-detail/reviews/product-review-carousel.view";
import {
  ProductReviewForm,
  type ProductReviewFormHandle,
} from "@/features/products/components/product-detail/reviews/product-review-form.view";
import { ProductReviewsSheet } from "@/features/products/components/product-detail/reviews/product-reviews-sheet.view";

type ProductDetailReviewsProps = {
  productId: number;
  reviewsResource?: ListingReviewsResource;
  detailPath?: string;
};

export const ProductDetailReviews = ({
  productId,
  reviewsResource = "owner-products",
  detailPath,
}: ProductDetailReviewsProps) => {
  const formRef = useRef<ProductReviewFormHandle>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { reviews, summary, isLoading } = useListingReviews(productId, reviewsResource);
  const signInPath = detailPath ?? `/products/${productId}`;
  const hasReviews = !isLoading && reviews.length > 0;

  return (
    <section className="mt-4 px-1 pb-2">
      <div className="mt-4 pb-2">
        <span className="text-sm font-bold text-neutral-800">نظرات کاربران</span>
      </div>

      {hasReviews ? (
        <ProductReviewCarousel reviews={reviews} onViewAll={() => setSheetOpen(true)} />
      ) : null}

      <ProductReviewForm
        ref={formRef}
        productId={productId}
        reviewsResource={reviewsResource}
        detailPath={signInPath}
      />

      <ProductReviewsSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        productId={productId}
        reviews={reviews}
        summary={summary}
        reviewsResource={reviewsResource}
        detailPath={signInPath}
      />
    </section>
  );
};
