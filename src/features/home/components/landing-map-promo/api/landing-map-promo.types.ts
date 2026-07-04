export type LandingMapPromoApiItem = {
  isActive: boolean;
  imagePath: string | null;
  linkUrl: string;
  ctaLabel: string;
  badgeLabel: string | null;
  startsAt: string | null;
  endsAt: string | null;
};

export type LandingMapPromoApiResponse = {
  status: string;
  message: string;
  data: {
    item: LandingMapPromoApiItem | null;
  };
};

export type LandingMapPromoItem = {
  imageUrl: string;
  href: string;
  ctaLabel: string;
  badgeLabel: string | null;
  alt: string;
};

export type MapPromoCardProps = {
  item: LandingMapPromoItem;
};
