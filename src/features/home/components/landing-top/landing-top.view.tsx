"use client";

import { LandingStories } from "@/features/home/components/landing-stories";

export const LandingTop = () => {
  return (
    <section
      aria-label="شروع صفحه"
      className="relative mx-auto w-full max-w-md overflow-hidden"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_-20%,rgba(0,140,69,0.08),transparent_55%)]"
      />
      <div className="relative z-[1] px-3 pt-1.5 pb-1">
        <LandingStories embedded />
      </div>
    </section>
  );
};
