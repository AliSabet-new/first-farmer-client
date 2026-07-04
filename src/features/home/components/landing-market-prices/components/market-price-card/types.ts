import type { LandingMarketPriceItem } from "@/features/home/components/landing-market-prices/api/landing-market-prices.types";

export type MarketPriceCardProps = {
  item: LandingMarketPriceItem;
  isActive?: boolean;
};
