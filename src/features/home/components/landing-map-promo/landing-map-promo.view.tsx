"use client";

import { MapPromoCard } from "@/features/home/components/landing-map-promo/components/map-promo-card";
import { useLandingMapPromo } from "@/features/home/components/landing-map-promo/api/use-landing-map-promo.api";

export const LandingMapPromo = () => {
  const { data: item } = useLandingMapPromo();

  if (!item) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-md py-2">
      <MapPromoCard item={item} />
    </section>
  );
};
