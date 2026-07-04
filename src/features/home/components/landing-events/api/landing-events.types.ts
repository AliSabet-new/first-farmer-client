export type LandingEventApiItem = {
  id: number;
  title: string;
  slug: string;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  category: string | null;
  executor: string | null;
  sponsor: string | null;
  createdAt: string;
  coverImage: string | null;
};

export type LandingEventsApiResponse = {
  status: string;
  message: string;
  data: {
    items: LandingEventApiItem[];
  };
};

export type LandingEventItem = {
  id: number;
  title: string;
  slug: string;
  coverImageUrl: string;
  location: string | null;
  startsAt: string;
};
