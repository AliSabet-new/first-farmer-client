export type LandingAboutApiItem = {
  outerImagePath?: string | null;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
};

export type LandingAboutApiResponse = {
  data?: {
    item?: LandingAboutApiItem | null;
  };
};

export type LandingAboutItem = {
  outerImageUrl: string | null;
  title: string;
  subtitle: string;
  body: string;
};
