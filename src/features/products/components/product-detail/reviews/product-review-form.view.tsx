"use client";

import Link from "next/link";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { toast } from "sonner";

import type { ListingReviewsResource } from "@/features/products/api/product-reviews.api";
import { useCreateListingReview } from "@/features/products/api/use-product-reviews.api";
import { StarRatingInput } from "@/features/products/components/product-detail/reviews/star-rating-input.view";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";

const MIN_BODY_LENGTH = 10;
const MAX_BODY_LENGTH = 2000;

export type ProductReviewFormHandle = {
  focus: () => void;
};

type ProductReviewFormProps = {
  productId: number;
  reviewsResource?: ListingReviewsResource;
  detailPath?: string;
  replyToId?: number | null;
  onSuccess?: () => void;
  onCancelReply?: () => void;
  className?: string;
};

export const ProductReviewForm = forwardRef<
  ProductReviewFormHandle,
  ProductReviewFormProps
>(({ productId, reviewsResource = "owner-products", detailPath, replyToId, onSuccess, onCancelReply, className }, ref) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const { data: profile, isLoading: isAuthLoading } = useProfile();
  const isAuthenticated = Boolean(profile?.id);
  const createReview = useCreateListingReview(productId, reviewsResource);

  useImperativeHandle(ref, () => ({
    focus: () => {
      textareaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      textareaRef.current?.focus();
    },
  }));

  const signInHref = `/auth/signin?backlink=${encodeURIComponent(detailPath ?? `/products/${productId}`)}`;
  const charCount = body.trim().length;
  const disabled =
    createReview.isPending ||
    isAuthLoading ||
    (rating < 1 && charCount < MIN_BODY_LENGTH) ||
    !isAuthenticated;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      const trimmedBody = body.trim();
      const hasScore = rating > 0;
      const hasLongBody = trimmedBody.length >= MIN_BODY_LENGTH;

      await createReview.mutateAsync({
        body: hasLongBody ? trimmedBody : undefined,
        score: hasScore ? rating : undefined,
        replyToId: replyToId ?? undefined,
      });
      toast.success("نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود");
      setBody("");
      setRating(0);
      onCancelReply?.();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت نظر");
    }
  };

    return (
      <form
        onSubmit={handleSubmit}
        className={cn("mt-2 rounded-lg border-2 p-2", className)}
      >
      {replyToId ? (
        <div className="mb-3 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <span>در حال پاسخ به یک نظر</span>
          <button
            type="button"
            onClick={onCancelReply}
            className="font-semibold underline"
          >
            لغو
          </button>
        </div>
      ) : null}

      {!isAuthLoading && !isAuthenticated ? (
        <p className="mb-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
          برای ثبت نظر{" "}
          <Link
            href={signInHref}
            className="font-bold text-newreezGreen underline"
          >
            وارد شوید
          </Link>
        </p>
      ) : null}

        <textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value.slice(0, MAX_BODY_LENGTH))}
          rows={3}
          placeholder="نظر شما ..."
          className="w-full resize-none rounded-md bg-gray-200 px-2 py-2 text-sm leading-7 text-gray-800 placeholder:text-gray-400 focus:outline-none"
        />

      {error ? <p className="mt-1 text-xs text-red-500">{error}</p> : null}

        <div className="mb-2 mt-2 flex items-center gap-3">
          <label className="text-sm font-bold text-neutral-700">امتیاز شما:</label>
          <StarRatingInput value={rating} onChange={setRating} layout="inline" />
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={disabled}
            className={cn(
              "mt-2 rounded-lg p-2 text-sm font-bold text-white transition-all",
              disabled ? "cursor-not-allowed bg-gray-200 text-gray-400" : "bg-newreezGreen active:scale-[0.98]",
            )}
          >
            {createReview.isPending ? "در حال ارسال..." : "ارسال نظر"}
          </button>
        </div>
    </form>
  );
});

ProductReviewForm.displayName = "ProductReviewForm";
