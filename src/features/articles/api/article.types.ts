export type ContentTag = {
  id: number;
  name: string;
  slug: string;
};

export type ArticleKind = "NEWS" | "ARTICLE";

export type ArticleFeedApiItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImagePath: string | null;
  categoryId: number | null;
  categoryName: string | null;
  kind: ArticleKind;
  tags: ContentTag[];
  publishedAt: string | null;
  viewCount: number;
  createdAt: string;
};

export type ArticleDetailApiItem = ArticleFeedApiItem & {
  authorUserId: number;
  body: string | null;
  status: string;
  approvalStatus: string;
  updatedAt: string;
  authorName: string | null;
};

export type ArticleFeedPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ArticleFeedApiResponse = {
  status: string;
  message: string;
  data: {
    data: ArticleFeedApiItem[];
    pagination: ArticleFeedPagination;
  };
};

export type ArticleDetailApiResponse = {
  status: string;
  message: string;
  data: ArticleDetailApiItem;
};

export type ArticleFeedItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  categoryName: string | null;
  kind: ArticleKind;
  tags: ContentTag[];
  publishedAt: string | null;
  displayTime: string | null;
  viewCount: number;
};

export type ArticleDetailItem = ArticleFeedItem & {
  body: string | null;
  authorName: string | null;
  dateLabel: string;
  readingTimeMinutes: number;
  updatedAt: string;
};

export type ArticleFeedFilters = {
  search?: string;
  categoryId?: number | null;
  kind?: ArticleKind | null;
  tag?: string | null;
};
