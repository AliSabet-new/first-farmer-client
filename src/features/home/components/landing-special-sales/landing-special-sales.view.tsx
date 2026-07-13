"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { SpecialSaleCarousel } from "@/features/home/components/landing-special-sales/components/special-sale-carousel";
import { useLandingSpecialSales } from "@/features/home/components/landing-special-sales/api/use-landing-special-sales.api";
import { LandingCarouselShimmer } from "@/features/home/components/landing-shimmers";

export const LandingSpecialSales = () => {
  const { data: items = [], isLoading } = useLandingSpecialSales();

  if (isLoading) {
    return <LandingCarouselShimmer withPrice />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="فروش ویژه" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="فروش ویژه" href="/special-sales" />

      <div className="mt-3 overflow-x-clip px-3">
        <SpecialSaleCarousel items={items} />
      </div>
    </section>
  );
};
