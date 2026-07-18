export type LandingNewsApiItem = {
  id: number;
  title: string;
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
};
