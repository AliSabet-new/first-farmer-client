export type LandingNewsTag = {
  name: string;
  slug: string;
};

export type LandingNewsApiItem = {
  id: number;
  title: string;
  tag?: LandingNewsTag | null;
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
  tag: LandingNewsTag | null;
};
