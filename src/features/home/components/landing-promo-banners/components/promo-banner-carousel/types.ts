import type { LandingPromoBannerItem } from "@/features/home/components/landing-promo-banners/api/landing-promo-banners.types";

export type PromoBannerCarouselProps = {
  items: LandingPromoBannerItem[];
};

export type PromoBannerSlideProps = {
  item: LandingPromoBannerItem;
};
