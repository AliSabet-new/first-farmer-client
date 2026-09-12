"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { ListingReviewsResource } from "@/features/products/api/product-reviews.api";
import type { ProductReview } from "@/features/products/api/product-reviews.types";
import {
  formatReviewUserName,
  getReviewUserInitials,
  RATING_LABELS,
} from "@/features/products/api/product-reviews.utils";
import {
  useCreateListingReview,
  useListingReviews,
} from "@/features/products/api/use-product-reviews.api";
import { formatRelativeListingTime } from "@/features/ads/utils/format-relative-time";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";

const SCORE_ONLY_BODY = "امتیاز بدون توضیحات";
const MIN_BODY_LENGTH = 10;
const MAX_BODY_LENGTH = 2000;
const COLLAPSED_COUNT = 3;

const fa = (value: number) => value.toLocaleString("fa-IR");

const Stars = ({ value, className }: { value: number; className?: string }) => (
  <div className={cn("flex items-center gap-0.5", className)} dir="ltr">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={cn(
          "size-3.5",
          star <= Math.round(value)
            ? "fill-secondary text-secondary"
            : "fill-muted text-muted",
        )}
      />
    ))}
  </div>
);

const RatingSummary = ({
  average,
  total,
  distribution,
}: {
  average: number;
  total: number;
  distribution: Record<number, number>;
}) => {
  const scored = [5, 4, 3, 2, 1].reduce((sum, star) => sum + (distribution[star] ?? 0), 0);

  return (
    <div className="flex items-stretch gap-4 rounded-2xl border border-border/60 bg-muted/25 p-4">
      <div className="flex w-[4.5rem] shrink-0 flex-col items-center justify-center gap-1.5 border-l border-border/60 pl-4">
        <span className="text-[26px] font-black leading-none text-foreground tabular-nums">
          {average.toLocaleString("fa-IR")}
        </span>
        <Stars value={average} />
        <span className="text-[10px] text-muted-foreground">از {fa(total)} نظر</span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star] ?? 0;
          const percent = scored > 0 ? Math.round((count / scored) * 100) : 0;

          return (
            <div key={star} className="flex items-center gap-2">
              <span className="w-3 text-[10px] text-muted-foreground tabular-nums">
                {fa(star)}
              </span>
              <Star className="size-2.5 shrink-0 fill-secondary/70 text-secondary/70" />
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-secondary transition-[width] duration-500"
                  style={{ width: `${percent}%` }}
                />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ReviewItem = ({ review }: { review: ProductReview }) => {
  const body = review.body.trim() === SCORE_ONLY_BODY ? "" : review.body.trim();
  const relativeTime = formatRelativeListingTime(review.createdAt);

  return (
    <article className="border-b border-border/40 py-4 last:border-0">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
          {getReviewUserInitials(review.user)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-bold text-foreground">
            {formatReviewUserName(review.user)}
          </p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
            {relativeTime || "اخیراً"}
          </p>
        </div>

        {review.score && review.score > 0 ? <Stars value={review.score} /> : null}
      </div>

      {body ? (
        <p className="mt-2.5 whitespace-pre-line text-[12.5px] leading-7 text-foreground/85">
          {body}
        </p>
      ) : null}

      {review.replies?.map((reply) => (
        <div
          key={reply.id}
          className="mt-3 rounded-xl border-r-2 border-primary/40 bg-muted/40 px-3 py-2.5"
        >
          <p className="text-[11px] font-bold text-primary">پاسخ عرضه‌کننده</p>
          <p className="mt-1 whitespace-pre-line text-[12px] leading-6 text-muted-foreground">
            {reply.body.trim()}
          </p>
        </div>
      ))}
    </article>
  );
};

export type SupplierListingReviewsProps = {
  listingId: number;
  reviewsResource: ListingReviewsResource;
  detailPath: string;
  variant?: "default" | "card";
};

export const SupplierListingReviews = ({
  listingId,
  reviewsResource,
  detailPath,
  variant = "default",
}: SupplierListingReviewsProps) => {
  const { reviews, summary, isLoading } = useListingReviews(listingId, reviewsResource);
  const createReview = useCreateListingReview(listingId, reviewsResource);
  const { data: profile, isLoading: isAuthLoading } = useProfile();

  const [expanded, setExpanded] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const isAuthenticated = Boolean(profile?.id);
  const signInHref = `/auth/signin?backlink=${encodeURIComponent(detailPath)}`;
  const charCount = body.trim().length;
  const isCard = variant === "card";

  const visibleReviews = useMemo(
    () => (expanded ? reviews : reviews.slice(0, COLLAPSED_COUNT)),
    [expanded, reviews],
  );

  const canSubmit =
    !createReview.isPending &&
    !isAuthLoading &&
    isAuthenticated &&
    (rating >= 1 || charCount >= MIN_BODY_LENGTH);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!isAuthenticated) {
      window.location.href = signInHref;
      return;
    }

    if (rating < 1 && charCount < MIN_BODY_LENGTH) {
      setError("لطفاً امتیاز دهید یا حداقل ۱۰ کاراکتر بنویسید");
      return;
    }

    setError("");

    try {
      await createReview.mutateAsync({
        body: charCount >= MIN_BODY_LENGTH ? body.trim() : undefined,
        score: rating > 0 ? rating : undefined,
      });
      toast.success("نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود");
      setBody("");
      setRating(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت نظر");
    }
  };

  return (
    <section
      className={cn(
        isCard
          ? "space-y-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_2px_14px_-2px_rgba(0,0,0,0.04)]"
          : "px-4 py-4",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-3",
          isCard && "border-b border-slate-100 pb-2.5",
          !isCard && "mb-3 items-baseline",
        )}
      >
        <div className="flex items-center gap-2">
          <h2
            className={cn(
              "font-bold text-foreground",
              isCard ? "text-sm text-slate-900" : "text-[13.5px]",
            )}
          >
            نظرات کاربران
          </h2>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-medium",
              isCard
                ? "bg-slate-100 text-slate-600"
                : "text-muted-foreground",
            )}
          >
            {fa(summary.total)} نظر
          </span>
        </div>
        {isCard ? (
          <div className="flex items-center gap-1 text-xs font-semibold text-amber-500">
            {summary.averageScore != null ? (
              <>
                <Stars value={summary.averageScore} />
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {summary.averageScore.toLocaleString("fa-IR")}
                </span>
              </>
            ) : (
              <>
                <Stars value={0} className="text-slate-300" />
                <span className="text-[11px] text-slate-400">(بدون امتیاز)</span>
              </>
            )}
          </div>
        ) : summary.total > 0 ? (
          <span className="text-[11px] text-muted-foreground">
            {fa(summary.total)} نظر
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="h-24 animate-pulse rounded-2xl bg-muted/50" />
      ) : (
        <>
          {!isCard && summary.averageScore != null ? (
            <RatingSummary
              average={summary.averageScore}
              total={summary.total}
              distribution={summary.distribution}
            />
          ) : null}

          {reviews.length > 0 ? (
            <div className={cn(!isCard && summary.averageScore != null && "mt-2")}>
              {visibleReviews.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}

              {reviews.length > COLLAPSED_COUNT && !expanded ? (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl border border-border/60 py-2.5 text-[12px] font-bold text-primary transition active:bg-muted/40"
                >
                  مشاهده {fa(reviews.length - COLLAPSED_COUNT)} نظر دیگر
                  <ChevronDown className="size-3.5" />
                </button>
              ) : null}
            </div>
          ) : (
            <div
              className={cn(
                "rounded-xl border border-dashed p-3 text-center",
                isCard
                  ? "border-slate-200 bg-slate-50/70"
                  : "border-border/70 px-4 py-6",
              )}
            >
              <p
                className={cn(
                  "font-medium text-muted-foreground",
                  isCard ? "text-xs text-slate-500" : "text-[12px]",
                )}
              >
                هنوز نظری ثبت نشده —{" "}
                <span className="font-semibold text-emerald-700">
                  اولین نفر باشید
                </span>
              </p>
            </div>
          )}
        </>
      )}

      <form
        onSubmit={handleSubmit}
        className={cn(
          isCard
            ? "space-y-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3"
            : "mt-4 rounded-2xl border border-border/60 p-4",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "font-bold text-slate-800",
              isCard ? "text-xs" : "text-[12.5px] text-foreground",
            )}
          >
            نظر خود را ثبت کنید
          </span>
          {isCard ? (
            <div className="flex items-center gap-1 text-[11px] text-slate-500">
              <span>امتیاز شما:</span>
              <div className="flex items-center gap-0.5" dir="ltr">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`امتیاز ${star}`}
                    className="p-0.5"
                  >
                    <Star
                      className={cn(
                        "size-4",
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "fill-slate-300 text-slate-300",
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {!isAuthLoading && !isAuthenticated ? (
          <p className="rounded-xl bg-muted/50 px-3 py-2.5 text-[12px] text-muted-foreground">
            برای ثبت نظر{" "}
            <Link href={signInHref} className="font-bold text-primary underline">
              وارد شوید
            </Link>
          </p>
        ) : (
          <>
            {!isCard ? (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-[11.5px] text-muted-foreground">امتیاز شما</span>
                <div className="flex items-center gap-0.5" dir="ltr">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`امتیاز ${star}`}
                      className="p-0.5 transition-transform active:scale-90"
                    >
                      <Star
                        className={cn(
                          "size-6",
                          star <= rating
                            ? "fill-secondary text-secondary"
                            : "fill-muted text-muted",
                        )}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 ? (
                  <span className="text-[11px] font-bold text-primary">
                    {RATING_LABELS[rating - 1]}
                  </span>
                ) : null}
              </div>
            ) : null}

            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value.slice(0, MAX_BODY_LENGTH))}
              rows={isCard ? 2 : 3}
              placeholder="تجربه خود از این محصول و عرضه‌کننده را بنویسید..."
              className={cn(
                "w-full resize-none outline-none transition",
                isCard
                  ? "rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-emerald-500"
                  : "mt-3 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5 text-[12.5px] leading-7 text-foreground placeholder:text-muted-foreground/70 focus:border-primary/40 focus:bg-background",
              )}
            />

            {error ? <p className="text-[11px] text-destructive">{error}</p> : null}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-slate-400">
                نظر شما پس از تأیید نمایش داده می‌شود
              </span>
              <Button
                type="submit"
                disabled={!canSubmit}
                className={cn(
                  "font-semibold",
                  isCard
                    ? "h-8 rounded-lg bg-emerald-600 px-4 text-xs hover:bg-emerald-700"
                    : "h-9 rounded-xl px-5 text-[12px] font-bold",
                )}
              >
                {createReview.isPending ? "در حال ارسال..." : "ثبت نظر"}
              </Button>
            </div>
          </>
        )}
      </form>
    </section>
  );
};
