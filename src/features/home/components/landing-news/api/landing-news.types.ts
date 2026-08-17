export type LandingNewsApiItem = {
  id: number;
  title: string;
  blogPriority?: number | null;
  type?: string | null;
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
  blogPriority: number | null;
  type: string | null;
};
