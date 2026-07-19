export type LandingEventApiItem = {
  id: number;
  title: string;
  slug: string;
  startsAt: string;
  location: string | null;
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
  coverImageUrl: string | null;
  location: string | null;
  startsAt: string;
};
