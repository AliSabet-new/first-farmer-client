export type LandingPromoBannerApiItem = {
  id?: string | number;
  imagePath?: string;
  badgeLabel?: string | null;
  contentLines?: string[];
  highlightText?: string | null;
  linkUrl?: string | null;
  ctaLabel?: string | null;
};

export type LandingPromoBannersApiResponse = {
  data?: {
    items?: LandingPromoBannerApiItem[];
  };
};

export type LandingPromoBannerItem = {
  id: string;
  imageUrl: string;
  badgeLabel: string;
  contentLines: string[];
  highlightText: string | null;
  href: string | null;
  ctaLabel: string | null;
  alt: string;
};
