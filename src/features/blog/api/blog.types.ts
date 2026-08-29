export type BlogPostApiItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImagePath: string | null;
  categoryId: number | null;
  categoryName: string | null;
  tags: { id: number; name: string; slug: string }[];
  publishedAt: string | null;
  viewCount: number;
  createdAt: string;
  readingTimeMinutes?: number | null;
};

export type BlogPostDetailApiItem = BlogPostApiItem & {
  authorUserId: number;
  body: string | null;
  status: string;
  approvalStatus: string;
  updatedAt: string;
  authorName: string | null;
};

export type BlogTagDisplayStyle = "AUTO" | "BOLD" | "NORMAL" | "BANNER";

export type BlogTagApiItem = {
  id: number;
  name: string;
  slug: string;
  postCount?: number;
  coverImagePath?: string | null;
  coverImageUrl?: string | null;
  icon?: string | null;
  iconUrl?: string | null;
  displayStyle?: BlogTagDisplayStyle;
  isBold?: boolean;
  sortOrder?: number;
};

export type BlogFeedPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type BlogFeedApiResponse = {
  status: string;
  message: string;
  data: {
    data: BlogPostApiItem[];
    pagination: BlogFeedPagination;
  };
};

export type BlogPostApiResponse = {
  status: string;
  message: string;
  data: BlogPostDetailApiItem;
};

export type BlogTagsApiResponse = {
  status: string;
  message: string;
  data: BlogTagApiItem[];
};

export type BlogSpotlightApiResponse = {
  status: string;
  message: string;
  data: BlogPostApiItem | null;
};

export type BlogRecommendedApiResponse = {
  status: string;
  message: string;
  data: BlogPostApiItem[];
};

export type BlogPostItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  categoryName: string | null;
  tags: { id: number; name: string; slug: string }[];
  publishedAt: string | null;
  displayTime: string;
  viewCount: number;
  readingTimeMinutes: number;
};

export type BlogPostDetailItem = BlogPostItem & {
  body: string | null;
  authorName: string | null;
  dateLabel: string;
  readingTimeMinutes: number;
  updatedAt: string;
};

export type BlogFeedFilters = {
  search?: string;
  tag?: string | null;
  excludeId?: number | null;
};
