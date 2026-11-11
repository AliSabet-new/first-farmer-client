"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { MarketPriceCarousel } from "@/features/home/components/landing-market-prices/components/market-price-carousel";
import { useLandingMarketPrices } from "@/features/home/components/landing-market-prices/api/use-landing-market-prices.api";
import type { LandingMarketPriceItem } from "@/features/home/components/landing-market-prices/api/landing-market-prices.types";
import { LandingMarketPricesShimmer } from "@/features/home/components/landing-shimmers";

export const LandingMarketPrices = ({
  initialData,
}: {
  initialData?: LandingMarketPriceItem[];
}) => {
  const { data: items = [], isLoading } = useLandingMarketPrices(initialData);

  if (isLoading) {
    return <LandingMarketPricesShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="market-prices" aria-label="قیمت روز" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="قیمت روز محصولات" href="/prices" />

      <div className="mt-3 overflow-x-clip px-3">
        <MarketPriceCarousel items={items} />
      </div>
    </section>
  );
};
