"use client";

import { Link } from "@/components/link";
import { OwnerProductCarousel } from "@/features/home/components/landing-owner-products/components/owner-product-carousel";
import { useLandingOwnerProducts } from "@/features/home/components/landing-owner-products/api/use-landing-owner-products.api";

export const LandingOwnerProducts = () => {
  const { data: items = [] } = useLandingOwnerProducts();

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto mt-4 w-full max-w-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 px-2">
          <span
            aria-hidden
            className="block h-5 w-1 rounded-full bg-newreezGreen"
          />
          <span className="font-semibold">
            جدیدترین محصولات{", ثبت"}
            <span className="font-extrabold text-red-500"> رایگان</span>
          </span>
        </div>

        <Link
          href="/products"
          className="flex items-center pl-2 text-newreezGreen"
        >
          <span className="border-b border-newreezGreen text-sm">
            مشاهده همه
          </span>
        </Link>
      </div>

      <p className="px-2 pt-2 text-xs text-gray-700">
        سبقت از بقیه در فروش محصول
      </p>

      <div className="mt-3 px-1">
        <OwnerProductCarousel items={items} />
      </div>
    </section>
  );
};
