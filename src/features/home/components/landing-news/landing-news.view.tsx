"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { NewsRotator } from "@/features/home/components/landing-news/components/news-rotator";
import { useLandingNews } from "@/features/home/components/landing-news/api/use-landing-news.api";
import type { LandingNewsItem } from "@/features/home/components/landing-news/api/landing-news.types";
import { LandingNewsShimmer } from "@/features/home/components/landing-shimmers";

export const LandingNews = ({
  initialData,
}: {
  initialData?: LandingNewsItem[];
}) => {
  const { data: items = [], isLoading } = useLandingNews(initialData);

  if (isLoading) {
    return <LandingNewsShimmer />;
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label="مجله" className="mx-auto w-full max-w-md py-3">
      <LandingSectionHeader title="مجله اول‌کشاورز" href="/blog" />
      <div className="mt-2">
        <NewsRotator items={items} />
      </div>
    </section>
  );
};
