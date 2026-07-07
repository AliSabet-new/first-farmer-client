"use client";

import { Link } from "@/components/link";
import { SpecialSaleCarousel } from "@/features/home/components/landing-special-sales/components/special-sale-carousel";
import { useLandingSpecialSales } from "@/features/home/components/landing-special-sales/api/use-landing-special-sales.api";

export const LandingSpecialSales = () => {
  const { data: items = [] } = useLandingSpecialSales();

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto mb-3 mt-2 w-full max-w-md overflow-hidden rounded-xl border border-rose-100/60 bg-gradient-to-b from-slate-50 via-white to-rose-50/30 py-2.5">
      <div className="mb-2 flex items-center justify-between px-3">
        <div className="text-right">
          <h2 className="text-sm font-bold text-gray-900">
            پیشنهادات منتخب اول کشاورز
          </h2>
          <p className="text-[11px] text-gray-500">
            بهترین فرصت‌های معامله امروز
          </p>
        </div>
        <Link
          href="/ads/special-sales"
          className="text-xs font-semibold text-newreezGreen"
        >
          مشاهده همه
        </Link>
      </div>

      <SpecialSaleCarousel items={items} />
    </section>
  );
};
