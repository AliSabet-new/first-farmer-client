"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { NewsRotator } from "@/features/home/components/landing-news/components/news-rotator";
import { useLandingNews } from "@/features/home/components/landing-news/api/use-landing-news.api";
import { LandingNewsShimmer } from "@/features/home/components/landing-shimmers";

export const LandingNews = () => {
  const { data: items = [], isLoading } = useLandingNews();

  if (isLoading) {
    return <LandingNewsShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="مقالات" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="مجله اول‌کشاورز" href="/blog" />
      <div className="mt-2">
        <NewsRotator items={items} />
      </div>
    </section>
  );
};
