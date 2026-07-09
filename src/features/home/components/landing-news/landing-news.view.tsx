"use client";

import { Link } from "@/components/link";
import { NewsRotator } from "@/features/home/components/landing-news/components/news-rotator";
import { useLandingNews } from "@/features/home/components/landing-news/api/use-landing-news.api";

export const LandingNews = () => {
  const { data: items = [] } = useLandingNews();

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto mt-4 w-full max-w-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 px-3">
          <span
            aria-hidden
            className="block h-5 w-1 rounded-full bg-newreezGreen"
          />
          <span className="font-semibold">جدیدترین مقالات</span>
        </div>

        <Link href="/blog" className="flex items-center pl-3 text-newreezGreen">
          <span className="border-b border-newreezGreen text-sm">
            مشاهده همه
          </span>
        </Link>
      </div>

      <p className="px-3 pt-2 text-xs text-gray-700">
        با اول کشاورز بروز باشید
      </p>

      <div className="mt-4">
        <NewsRotator items={items} />
      </div>
    </section>
  );
};
