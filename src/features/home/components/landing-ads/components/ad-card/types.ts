import type { LandingAdItem } from "@/features/home/components/landing-ads/api/landing-ads.types";

export type AdCardProps = {
  item: LandingAdItem;
  priority?: boolean;
};
