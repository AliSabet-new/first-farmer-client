"use client";

import { MessageCircle, Quote } from "lucide-react";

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
    relativeTime === "همین الان" ||
    relativeTime === "دقایقی پیش" ||
    relativeTime.includes("ساعت پیش");
  const isYesterday = relativeTime === "دیروز";
  const displayBody =
    review.body.trim() === SCORE_ONLY_BODY ? "" : review.body.trim();
  const sellerReply = review.replies?.[0];

  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-linear-to-b from-muted/40 to-background p-4",
        preview && "min-h-[168px]",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary ring-2 ring-background">
          {getReviewUserInitials(review.user)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {formatReviewUserName(review.user)}
            </p>
            {review.score && review.score > 0 ? (
              <StarRatingDisplay value={review.score} size="sm" className="shrink-0 gap-0.5" />
            ) : null}
          </div>
          <p
            className={cn(
              "mt-0.5 text-[11px]",
              isToday && "font-semibold text-primary",
              isYesterday && "font-medium text-amber-600",
              !isToday && !isYesterday && "text-muted-foreground",
            )}
          >
            {relativeTime || "اخیراً"}
          </p>
        </div>
      </div>

      <div className="relative mt-3 flex-1">
        {displayBody ? (
          <>
            <Quote
              className="pointer-events-none absolute -inset-s-0.5 -top-0.5 size-4 text-primary/20"
              aria-hidden
            />
            <p
              className={cn(
                "ps-4 text-sm leading-6 text-foreground/85",
                preview && "line-clamp-3",
              )}
            >
              {displayBody}
            </p>
          </>
        ) : (
          <p className="ps-1 text-sm text-muted-foreground">فقط امتیاز ثبت شده</p>
        )}
      </div>

      {sellerReply ? (
        <div className="mt-3 rounded-xl border border-primary/15 bg-primary/4 px-3 py-2">
          <p className="text-[11px] font-semibold text-primary">پاسخ فروشنده</p>
          <p className={cn("mt-0.5 text-xs leading-5 text-muted-foreground", preview && "line-clamp-2")}>
            {sellerReply.body}
          </p>
        </div>
      ) : null}
    </article>
  );
};

export const ProductReviewEmptyPreview = ({
  onWriteReview,
}: {
  onWriteReview: () => void;
}) => (
  <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
      <MessageCircle className="size-7 text-muted-foreground" />
    </div>
    <h4 className="text-base font-medium text-foreground">هنوز نظری ثبت نشده</h4>
    <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
      اولین نفری باشید که نظر خود را در مورد این محصول به اشتراک می‌گذارد
    </p>
    <button
      type="button"
      onClick={onWriteReview}
      className="mt-4 rounded-xl bg-newreezGreen px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
    >
      نظر خود را بنویسید
    </button>
  </div>
);
