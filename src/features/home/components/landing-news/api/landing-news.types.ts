export type LandingNewsApiItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImagePath: string | null;
  categoryId: number | null;
  categoryName: string | null;
  publishedAt: string | null;
  viewCount: number;
  createdAt: string;
};

export type LandingNewsApiResponse = {
  status: string;
  message: string;
  data: {
    items: LandingNewsApiItem[];
  };
};

export type LandingNewsItem = {
  id: number;
  title: string;
  slug: string;
  coverImageUrl: string;
  categoryName: string | null;
  publishedAt: string | null;
};
