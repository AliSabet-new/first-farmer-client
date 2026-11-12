import type { LandingAdApiItem } from "@/features/home/components/landing-ads/api/landing-ads.types";
import type { LandingAdItem } from "@/features/home/components/landing-ads/api/landing-ads.types";
import { normalizeLandingAds } from "@/features/home/components/landing-ads/api/use-landing-ads.api";
import type { LandingEventApiItem } from "@/features/home/components/landing-events/api/landing-events.types";
import type { LandingEventItem } from "@/features/home/components/landing-events/api/landing-events.types";
import { normalizeLandingEvents } from "@/features/home/components/landing-events/api/use-landing-events.api";
import type { LandingHotSearchApiItem } from "@/features/home/components/landing-hot-searches/api/landing-hot-searches.types";
import type { LandingHotSearchItem } from "@/features/home/components/landing-hot-searches/api/landing-hot-searches.types";
import { normalizeLandingHotSearches } from "@/features/home/components/landing-hot-searches/api/use-landing-hot-searches.api";
import type { LandingMarketPriceApiItem } from "@/features/home/components/landing-market-prices/api/landing-market-prices.types";
import type { LandingMarketPriceItem } from "@/features/home/components/landing-market-prices/api/landing-market-prices.types";
import { normalizeLandingMarketPrices } from "@/features/home/components/landing-market-prices/api/use-landing-market-prices.api";
import type { LandingNewsApiItem } from "@/features/home/components/landing-news/api/landing-news.types";
import type { LandingNewsItem } from "@/features/home/components/landing-news/api/landing-news.types";
import { normalizeLandingNews } from "@/features/home/components/landing-news/api/use-landing-news.api";
import type { LandingOwnerProductApiItem } from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";
import type { LandingOwnerProductItem } from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";
import { normalizeLandingOwnerProducts } from "@/features/home/components/landing-owner-products/api/use-landing-owner-products.api";
import { landingGet, withLandingCache } from "@/features/home/landing-query";
import { useQuery } from "@tanstack/react-query";

type LandingBelowFoldResponse = {
  status: string;
  data?: {
    ownerProducts?: { items?: LandingOwnerProductApiItem[] };
    marketPrices?: { items?: LandingMarketPriceApiItem[] };
    ads?: { items?: LandingAdApiItem[] };
    news?: { items?: LandingNewsApiItem[] };
    events?: { items?: LandingEventApiItem[] };
    hotSearches?: { items?: LandingHotSearchApiItem[] };
  };
};

export type LandingBelowFoldData = {
  ownerProducts: LandingOwnerProductItem[];
  marketPrices: LandingMarketPriceItem[];
  ads: LandingAdItem[];
  news: LandingNewsItem[];
  events: LandingEventItem[];
  hotSearches: LandingHotSearchItem[];
};

export const fetchLandingBelowFold = async (): Promise<LandingBelowFoldData> => {
  const response = await landingGet<LandingBelowFoldResponse>("/landing/below-fold");
  const data = response?.data;

  return {
    ownerProducts: normalizeLandingOwnerProducts(data?.ownerProducts?.items),
    marketPrices: normalizeLandingMarketPrices(data?.marketPrices?.items),
    ads: normalizeLandingAds(data?.ads?.items),
    news: normalizeLandingNews(data?.news?.items),
    events: normalizeLandingEvents(data?.events?.items),
    hotSearches: normalizeLandingHotSearches(data?.hotSearches?.items),
  };
};

export const useLandingBelowFold = () =>
  useQuery({
    queryKey: ["landing", "below-fold"],
    queryFn: fetchLandingBelowFold,
    ...withLandingCache(),
  });
