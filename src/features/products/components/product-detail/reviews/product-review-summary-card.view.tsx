"use client";

import { StarRatingDisplay } from "@/features/products/components/product-detail/reviews/star-rating-display.view";
import type { ProductReviewSummary } from "@/features/products/api/product-reviews.types";
import { cn } from "@/lib/utils";

type ProductReviewSummaryCardProps = {
  summary: ProductReviewSummary;
  className?: string;
};

export const ProductReviewSummaryCard = ({ summary, className }: ProductReviewSummaryCardProps) => {
  const maxCount = Math.max(...Object.values(summary.distribution), 1);
  const hasReviews = summary.total > 0 && summary.averageScore != null;

  if (!hasReviews) {
    return (
      <div className={cn("rounded-xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500", className)}>
        هنوز امتیازی ثبت نشده
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl border border-gray-100 bg-gray-50/80 p-4", className)}>
      <div className="flex items-center gap-4">
        <div className="text-center">
          <p className="text-3xl font-black leading-none text-gray-900">{summary.averageScore!.toFixed(1)}</p>
          <StarRatingDisplay value={summary.averageScore!} size="sm" className="mt-1 justify-center" />
          <p className="mt-1 text-xs text-gray-500">{summary.total} نظر</p>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.distribution[star] ?? 0;
            const width = (count / maxCount) * 100;

            return (
              <div key={star} className="flex items-center gap-2 text-[11px]">
                <span className="w-3 text-gray-500">{star}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
