"use client";

import { Clock, MessageCircle } from "lucide-react";

import { formatRelativeListingTime } from "@/features/ads/utils/format-relative-time";
import type { ProductReview } from "@/features/products/api/product-reviews.types";
import {
  formatReviewUserName,
  getReviewUserInitials,
} from "@/features/products/api/product-reviews.utils";
import { StarRatingDisplay } from "@/features/products/components/product-detail/reviews/star-rating-display.view";
import { cn } from "@/lib/utils";

const SCORE_ONLY_BODY = "امتیاز بدون توضیحات";

type ProductReviewCardProps = {
  review: ProductReview;
  preview?: boolean;
  className?: string;
};

export const ProductReviewCard = ({
  review,
  preview = false,
  className,
}: ProductReviewCardProps) => {
  const relativeTime = formatRelativeListingTime(review.createdAt);
  const isToday =
    relativeTime === "امروز" ||
    relativeTime === "لحظاتی پیش" ||
    relativeTime === "دقایقی پیش";
  const isYesterday = relativeTime === "دیروز";
  const displayBody =
    review.body.trim() === SCORE_ONLY_BODY ? "" : review.body.trim();

  return (
    <article
      className={cn(
        "flex flex-col rounded-lg border border-gray-100 bg-white p-4 shadow-sm",
        preview ? "h-[200px]" : "min-h-0",
        className,
      )}
    >
      <div className="mb-3 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
          {getReviewUserInitials(review.user)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {formatReviewUserName(review.user)}
          </p>
          {review.score && review.score > 0 ? (
            <StarRatingDisplay
              value={review.score}
              size="sm"
              className="mt-1"
            />
          ) : null}
        </div>
      </div>

      {displayBody ? (
        <p
          className={cn(
            "flex-1 text-sm leading-relaxed text-gray-700",
            preview && "line-clamp-3",
          )}
        >
          {displayBody}
        </p>
      ) : (
        <p className="flex-1 text-sm text-gray-400">فقط امتیاز ثبت شده</p>
      )}

      {review.replies && review.replies.length > 0 ? (
        <div className="mt-2 rounded-lg bg-gray-50 p-2">
          <p className="mb-0.5 text-[11px] font-semibold text-emerald-700">
            پاسخ فروشنده
          </p>
          <p className="line-clamp-2 text-xs leading-5 text-gray-600">
            {review.replies[0].body}
          </p>
        </div>
      ) : null}

      <div className="mt-auto flex items-center gap-1 border-t border-gray-50 pt-2 text-xs">
        <Clock className="h-3.5 w-3.5 shrink-0 text-gray-400" />
        <span
          className={cn(
            isToday && "font-semibold text-[#1ea44a]",
            isYesterday && "font-medium text-[#c8a400]",
            !isToday && !isYesterday && "text-gray-600",
          )}
        >
          {relativeTime || "اخیراً"}
        </span>
      </div>
    </article>
  );
};

export const ProductReviewEmptyPreview = ({
  onWriteReview,
}: {
  onWriteReview: () => void;
}) => (
  <div className="rounded-lg bg-gray-50 py-10 text-center">
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
      <MessageCircle className="h-7 w-7 text-gray-400" />
    </div>
    <h4 className="text-base font-medium text-gray-900">هنوز نظری ثبت نشده</h4>
    <p className="mx-auto mt-2 max-w-xs text-sm text-gray-500">
      اولین نفری باشید که نظر خود را در مورد این محصول به اشتراک می‌گذارد
    </p>
    <button
      type="button"
      onClick={onWriteReview}
      className="mt-4 rounded-lg bg-newreezGreen px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
    >
      نظر خود را بنویسید
    </button>
  </div>
);
