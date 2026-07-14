"use client";

import { Drawer } from "vaul";
import { X } from "lucide-react";
import { useState } from "react";

import type { ListingReviewsResource } from "@/features/products/api/product-reviews.api";
import type {
  ProductReview,
  ProductReviewSummary,
} from "@/features/products/api/product-reviews.types";
import { ProductReviewCard } from "@/features/products/components/product-detail/reviews/product-review-card.view";
import { ProductReviewForm } from "@/features/products/components/product-detail/reviews/product-review-form.view";
import { ProductReviewSummaryCard } from "@/features/products/components/product-detail/reviews/product-review-summary-card.view";

type ProductReviewsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: number;
  reviews: ProductReview[];
  summary: ProductReviewSummary;
  reviewsResource?: ListingReviewsResource;
  detailPath?: string;
};

export const ProductReviewsSheet = ({
  open,
  onOpenChange,
  productId,
  reviews,
  summary,
  reviewsResource = "owner-products",
  detailPath,
}: ProductReviewsSheetProps) => {
  const [replyToId, setReplyToId] = useState<number | null>(null);

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setReplyToId(null);
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[390] bg-black/50" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-[400] mx-auto flex h-[90vh] max-w-md flex-col rounded-t-2xl bg-white outline-none scrollbar-none">
          <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-gray-300" />
          <div className="flex items-center justify-between px-4 py-3">
            <Drawer.Title className="text-base font-bold text-gray-900">
              همه نظرات
            </Drawer.Title>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100"
              aria-label="بستن"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 scrollbar-none">
            <ProductReviewSummaryCard summary={summary} className="mb-4" />

            <div className="mb-4 space-y-3">
              {reviews.map((review) => (
                <div key={review.id}>
                  <ProductReviewCard review={review} />
                  <button
                    type="button"
                    onClick={() => setReplyToId(review.id)}
                    className="mt-1.5 text-xs font-semibold text-newreezGreen"
                  >
                    پاسخ به این نظر
                  </button>
                </div>
              ))}
            </div>

            <ProductReviewForm
              productId={productId}
              reviewsResource={reviewsResource}
              detailPath={detailPath}
              replyToId={replyToId}
              onCancelReply={() => setReplyToId(null)}
              onSuccess={() => setReplyToId(null)}
            />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
