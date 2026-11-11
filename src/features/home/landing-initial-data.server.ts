import "server-only";

import { fetchLandingAds } from "@/features/home/components/landing-ads/api/use-landing-ads.api";
import { fetchLandingBanners } from "@/features/home/components/landing-banner/api/use-landing-banners.api";
import { fetchLandingEvents } from "@/features/home/components/landing-events/api/use-landing-events.api";
import { fetchLandingHotSearches } from "@/features/home/components/landing-hot-searches/api/use-landing-hot-searches.api";
import { fetchLandingMarketPrices } from "@/features/home/components/landing-market-prices/api/use-landing-market-prices.api";
import { fetchLandingNewestSuppliers } from "@/features/home/components/landing-newest-suppliers/api/use-landing-newest-suppliers.api";
import { fetchLandingNews } from "@/features/home/components/landing-news/api/use-landing-news.api";
import { fetchLandingOwnerProducts } from "@/features/home/components/landing-owner-products/api/use-landing-owner-products.api";
import { fetchLandingPopups } from "@/features/home/components/landing-popup/api/use-landing-popups.api";
import { fetchLandingVideoStories } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

const load = async <T>(task: () => Promise<T>): Promise<T | undefined> => {
  try {
    return await task();
  } catch {
    return undefined;
  }
};

export const loadLandingInitialData = async () => {
  const [
    banners,
    stories,
    newestSuppliers,
    popups,
    ownerProducts,
    marketPrices,
    ads,
    news,
    events,
    hotSearches,
  ] = await Promise.all([
    load(fetchLandingBanners),
    load(fetchLandingVideoStories),
    load(fetchLandingNewestSuppliers),
    load(fetchLandingPopups),
    load(fetchLandingOwnerProducts),
    load(fetchLandingMarketPrices),
    load(fetchLandingAds),
    load(fetchLandingNews),
    load(fetchLandingEvents),
    load(fetchLandingHotSearches),
  ]);

  return {
    banners,
    stories,
    newestSuppliers,
    popups,
    ownerProducts,
    marketPrices,
    ads,
    news,
    events,
    hotSearches,
  };
};
