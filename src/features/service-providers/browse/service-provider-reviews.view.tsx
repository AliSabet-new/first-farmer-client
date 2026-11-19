"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { ProductReview } from "@/features/products/api/product-reviews.types";
import {
  formatReviewUserName,
  getReviewUserInitials,
  RATING_LABELS,
} from "@/features/products/api/product-reviews.utils";
import {
  useCreateServiceProviderReview,
  useServiceProviderReviews,
} from "@/features/service-providers/api/use-service-provider-reviews.api";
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
            ? "fill-amber-400 text-amber-400"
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
  const scored = [5, 4, 3, 2, 1].reduce(
    (sum, star) => sum + (distribution[star] ?? 0),
    0,
  );

  return (
    <div className="flex items-stretch gap-4 rounded-2xl border border-emerald-950/8 bg-[#f7faf6] p-4">
      <div className="flex w-[4.5rem] shrink-0 flex-col items-center justify-center gap-1.5 border-l border-emerald-950/8 pl-4">
        <span className="text-[26px] font-black leading-none tabular-nums text-[#152219]">
          {average.toLocaleString("fa-IR")}
        </span>
        <Stars value={average} />
        <span className="text-[10px] text-muted-foreground">
          از {fa(total)} نظر
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star] ?? 0;
          const percent = scored > 0 ? Math.round((count / scored) * 100) : 0;

          return (
            <div key={star} className="flex items-center gap-2">
              <span className="w-3 text-[10px] tabular-nums text-muted-foreground">
                {fa(star)}
              </span>
              <Star className="size-2.5 shrink-0 fill-amber-400/70 text-amber-400/70" />
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
                <span
                  className="block h-full rounded-full bg-amber-400 transition-[width] duration-500"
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

const ReviewItem = ({
  review,
  replyLabel = "پاسخ خدمات‌دهنده",
}: {
  review: ProductReview;
  replyLabel?: string;
}) => {
  const body =
    review.body.trim() === SCORE_ONLY_BODY ? "" : review.body.trim();
  const relativeTime = formatRelativeListingTime(review.createdAt);

  return (
    <article className="border-b border-emerald-950/6 py-4 last:border-0">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
          {getReviewUserInitials(review.user)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-bold text-[#152219]">
            {formatReviewUserName(review.user)}
          </p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
            {relativeTime || "اخیراً"}
          </p>
        </div>

        {review.score && review.score > 0 ? (
          <Stars value={review.score} />
        ) : null}
      </div>

      {body ? (
        <p className="mt-2.5 whitespace-pre-line text-[12.5px] leading-7 text-foreground/85">
          {body}
        </p>
      ) : null}

      {review.replies?.map((reply) => (
        <div
          key={reply.id}
          className="mt-3 rounded-xl border-r-2 border-primary/40 bg-[#edf3eb] px-3 py-2.5"
        >
          <p className="text-[11px] font-bold text-primary">{replyLabel}</p>
          <p className="mt-1 whitespace-pre-line text-[12px] leading-6 text-muted-foreground">
            {reply.body.trim()}
          </p>
        </div>
      ))}
    </article>
  );
};

export type ServiceProviderReviewsPanelProps = {
  slug: string;
  returnPath: string;
  /** Hide submit form for the profile owner. */
  canSubmit?: boolean;
  /** Farmer-facing noun for greenhouse vs generic provider. */
  entityLabel?: "گلخانه" | "خدمات‌دهنده";
};

export const ServiceProviderReviewsPanel = ({
  slug,
  returnPath,
  canSubmit = true,
  entityLabel = "خدمات‌دهنده",
}: ServiceProviderReviewsPanelProps) => {
  const { reviews, summary, isLoading } = useServiceProviderReviews(slug);
  const createReview = useCreateServiceProviderReview(slug);
  const { data: profile, isLoading: isAuthLoading } = useProfile();

  const [expanded, setExpanded] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  const isAuthenticated = Boolean(profile?.id);
  const signInHref = `/auth/signin?backlink=${encodeURIComponent(returnPath)}`;
  const charCount = body.trim().length;

  const visibleReviews = useMemo(
    () => (expanded ? reviews : reviews.slice(0, COLLAPSED_COUNT)),
    [expanded, reviews],
  );

  const formEnabled =
    canSubmit &&
    !createReview.isPending &&
    !isAuthLoading &&
    isAuthenticated &&
    (rating >= 1 || charCount >= MIN_BODY_LENGTH);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!canSubmit) return;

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
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3 px-0.5">
        <h2 className="text-[15px] font-bold tracking-tight text-[#152219]">
          نظرات کاربران
        </h2>
        {summary.total > 0 ? (
          <span className="text-[11px] text-muted-foreground">
            {fa(summary.total)} نظر
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="h-24 animate-pulse rounded-2xl bg-white/80" />
      ) : (
        <>
          {summary.averageScore != null ? (
            <RatingSummary
              average={summary.averageScore}
              total={summary.total}
              distribution={summary.distribution}
            />
          ) : null}

          {reviews.length > 0 ? (
            <div
              className={cn(
                "rounded-2xl bg-white/90 px-4 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]",
                summary.averageScore != null && "mt-1",
              )}
            >
              {visibleReviews.map((review) => (
                <ReviewItem
                  key={review.id}
                  review={review}
                  replyLabel={`پاسخ ${entityLabel}`}
                />
              ))}

              {reviews.length > COLLAPSED_COUNT && !expanded ? (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="mb-3 mt-1 flex w-full items-center justify-center gap-1 rounded-xl border border-emerald-950/8 py-2.5 text-[12px] font-bold text-primary transition active:bg-[#edf3eb]"
                >
                  مشاهده {fa(reviews.length - COLLAPSED_COUNT)} نظر دیگر
                  <ChevronDown className="size-3.5" />
                </button>
              ) : null}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-emerald-900/15 bg-white/70 px-4 py-8 text-center text-[12px] text-muted-foreground">
              هنوز نظری ثبت نشده — اولین نفر باشید
            </p>
          )}
        </>
      )}

      {canSubmit ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white/90 p-4 shadow-[0_1px_0_rgba(15,40,20,0.04)] ring-1 ring-black/[0.04]"
        >
          <p className="text-[12.5px] font-bold text-[#152219]">
            نظر خود را ثبت کنید
          </p>
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
            در این فاز همه می‌توانند نظر بگذارند؛ پس از تأیید نمایش داده می‌شود.
          </p>

          {!isAuthLoading && !isAuthenticated ? (
            <p className="mt-3 rounded-xl bg-[#edf3eb] px-3 py-2.5 text-[12px] text-muted-foreground">
              برای ثبت نظر{" "}
              <Link
                href={signInHref}
                className="font-bold text-primary underline"
              >
                وارد شوید
              </Link>
            </p>
          ) : (
            <>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-[11.5px] text-muted-foreground">
                  امتیاز شما
                </span>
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
                            ? "fill-amber-400 text-amber-400"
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

              <textarea
                value={body}
                onChange={(event) =>
                  setBody(event.target.value.slice(0, MAX_BODY_LENGTH))
                }
                rows={3}
                placeholder={`تجربه همکاری با این ${entityLabel} را بنویسید...`}
                className="mt-3 w-full resize-none rounded-xl border border-emerald-950/10 bg-[#f7faf6] px-3 py-2.5 text-[12.5px] leading-7 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary/40 focus:bg-white"
              />

              {error ? (
                <p className="mt-1.5 text-[11px] text-destructive">{error}</p>
              ) : null}

              <Button
                type="submit"
                disabled={!formEnabled}
                className="mt-3 h-11 w-full rounded-xl text-[13px] font-bold"
              >
                {createReview.isPending ? "در حال ارسال…" : "ثبت نظر"}
              </Button>
            </>
          )}
        </form>
      ) : (
        <p className="rounded-2xl bg-[#edf3eb] px-4 py-3 text-center text-[12px] text-muted-foreground">
          نمی‌توانید برای پروفایل خودتان نظر ثبت کنید.
        </p>
      )}
    </section>
  );
};
