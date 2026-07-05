"use client";

import { Link } from "@/components/link";
import { MarketPriceCarousel } from "@/features/home/components/landing-market-prices/components/market-price-carousel";
import { useLandingMarketPrices } from "@/features/home/components/landing-market-prices/api/use-landing-market-prices.api";

export const LandingMarketPrices = () => {
  const { data: items = [] } = useLandingMarketPrices();

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="market-prices" className="mx-auto w-full max-w-md py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 px-2">
          <span
            aria-hidden
            className="block h-5 w-1 rounded-full bg-newreezGreen"
          />
          <span className="font-semibold">
            قیمت روز محصولات{" "}
            <sup className="rounded-full bg-newreezGreen px-1 text-[9px] font-normal text-white">
              در میدان
            </sup>
          </span>
        </div>

        <Link
          href="/prices"
          className="flex items-center pl-2 text-newreezGreen"
        >
          <span className="border-b border-newreezGreen text-sm">
            مشاهده همه
          </span>
        </Link>
      </div>

      <div className="mt-3 px-1">
        <MarketPriceCarousel items={items} />
      </div>
    </section>
  );
};
