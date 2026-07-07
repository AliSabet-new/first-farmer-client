"use client";

import { Link } from "@/components/link";
import { AdCarousel } from "@/features/home/components/landing-ads/components/ad-carousel";
import { useLandingAds } from "@/features/home/components/landing-ads/api/use-landing-ads.api";

export const LandingAds = () => {
  const { data: items = [] } = useLandingAds();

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
          <span className="font-semibold">جدیدترین آگهی ها</span>
        </div>

        <Link href="/ads" className="flex items-center pl-2 text-newreezGreen">
          <span className="border-b border-newreezGreen text-sm">
            مشاهده همه
          </span>
        </Link>
      </div>

      <p className="px-2 pt-2 text-xs text-gray-700">فروش راحت با اول کشاورز</p>

      <div className="mt-3 px-1">
        <AdCarousel items={items} />
      </div>
    </section>
  );
};
