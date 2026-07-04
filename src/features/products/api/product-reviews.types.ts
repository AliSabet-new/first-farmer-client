export type ProductReviewUser = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
};

export type ProductReview = {
  id: number;
  score: number | null;
  body: string;
  replyToId: number | null;
  createdAt: string;
  user: ProductReviewUser;
  replies?: ProductReview[];
};

export type ProductReviewSummary = {
  total: number;
  averageScore: number | null;
  distribution: Record<number, number>;
};

export type ProductReviewsResponse = {
  status: string;
  message: string;
  data: {
    reviews: ProductReview[];
    summary: ProductReviewSummary;
  };
};

export type CreateProductReviewPayload = {
  body?: string;
  score?: number;
  replyToId?: number;
};

export type CreateProductReviewResponse = {
  status: string;
  message: string;
  data: ProductReview;
};
