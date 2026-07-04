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

export const formatReviewUserName = (user: ProductReview["user"]) => {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  if (fullName) return fullName;

  const digits = user.phone?.replace(/\D/g, "") ?? "";
  if (digits.length >= 4) return `کاربر ${digits.slice(-4)}`;
  return "کاربر";
};

export const getReviewUserInitials = (user: ProductReview["user"]) => {
  const name = formatReviewUserName(user);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

export const RATING_LABELS = ["خیلی بد", "بد", "متوسط", "خوب", "عالی"] as const;
