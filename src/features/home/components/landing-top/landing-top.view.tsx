"use client";

import { LandingStories } from "@/features/home/components/landing-stories";
import type { LandingStoryListItem } from "@/features/home/components/landing-stories/api/use-landing-video-stories.api";

export const LandingTop = ({
  initialStories,
}: {
  initialStories?: LandingStoryListItem[];
}) => {
  return (
    <section
      aria-label="شروع صفحه"
      className="relative mx-auto w-full max-w-md"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_-20%,rgba(0,140,69,0.08),transparent_55%)]"
      />
      <div className="relative z-1 pt-1.5 pb-1 pr-3">
        <LandingStories embedded initialList={initialStories} />
      </div>
    </section>
  );
};
