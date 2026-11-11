"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { OwnerProductCarousel } from "@/features/home/components/landing-owner-products/components/owner-product-carousel";
import { useLandingOwnerProducts } from "@/features/home/components/landing-owner-products/api/use-landing-owner-products.api";
import type { LandingOwnerProductItem } from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";
import { LandingCarouselShimmer } from "@/features/home/components/landing-shimmers";

export const LandingOwnerProducts = ({
  initialData,
}: {
  initialData?: LandingOwnerProductItem[];
}) => {
  const { data: items = [], isLoading } = useLandingOwnerProducts(initialData);

  if (isLoading) {
    return <LandingCarouselShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="جدیدترین محصولات" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader
        title={
          <>
       {" "}جدیدترین محصولات، ثبت
            <span className="ms-1 font-extrabold text-rose-500"> رایگان</span>
          </>
        }
        href="/products"
      />

      <div className="mt-3 overflow-x-clip px-3">
        <OwnerProductCarousel items={items} />
      </div>
    </section>
  );
};
