"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { OwnerProductCarousel } from "@/features/home/components/landing-owner-products/components/owner-product-carousel";
import { useLandingOwnerProducts } from "@/features/home/components/landing-owner-products/api/use-landing-owner-products.api";

export const LandingOwnerProducts = () => {
  const { data: items = [] } = useLandingOwnerProducts();

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="جدیدترین محصولات" className="mx-auto w-full max-w-md py-2">
      <LandingSectionHeader
        title={
          <>
            جدیدترین محصولات
            <span className="ms-1 font-extrabold text-rose-500">رایگان</span>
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
