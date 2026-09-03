import type { ProductReview } from "@/features/products/api/product-reviews.types";

export const organizeProductReviews = (reviews: ProductReview[]): ProductReview[] => {
  const map = new Map<number, ProductReview>();

  for (const review of reviews) {
    map.set(review.id, { ...review, replies: [] });
  }

  for (const review of reviews) {
    if (review.replyToId != null) {
      const parent = map.get(review.replyToId);
      const child = map.get(review.id);
      if (parent && child) {
        parent.replies = [...(parent.replies ?? []), child];
      }
    }
  }

  return reviews
    .filter((review) => review.replyToId == null)
    .map((review) => map.get(review.id)!)
    .sort((a, b) => b.id - a.id);
};

export const formatReviewUserName = (user: {
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
} | null | undefined) => {
  const digits = user?.phone?.replace(/\D/g, "") ?? "";
  if (digits.length >= 4) return `کاربر ${digits.slice(-4)}`;
  return "کاربر";
};

export const getReviewUserInitials = (user: {
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
} | null | undefined) => {
  const digits = user?.phone?.replace(/\D/g, "") ?? "";
  if (digits.length >= 2) return digits.slice(-2);
  return "ک";
};

export const RATING_LABELS = ["خیلی بد", "بد", "متوسط", "خوب", "عالی"] as const;
