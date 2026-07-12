"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { MarketPriceCarousel } from "@/features/home/components/landing-market-prices/components/market-price-carousel";
import { useLandingMarketPrices } from "@/features/home/components/landing-market-prices/api/use-landing-market-prices.api";

export const LandingMarketPrices = () => {
  const { data: items = [] } = useLandingMarketPrices();

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="market-prices" aria-label="قیمت روز" className="mx-auto w-full max-w-md py-2">
      <LandingSectionHeader
        title={
          <>
            قیمت روز محصولات
            <sup className="ms-1 rounded-full bg-primary px-1.5 py-px text-[9px] font-normal text-primary-foreground">
              در میدان
            </sup>
          </>
        }
        href="/prices"
      />

      <div className="mt-3 overflow-x-clip px-3">
        <MarketPriceCarousel items={items} />
      </div>
    </section>
  );
};
