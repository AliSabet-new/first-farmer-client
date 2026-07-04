"use client";

import { AboutContent } from "@/features/home/components/landing-about/components/about-content";
import { useLandingAbout } from "@/features/home/components/landing-about/api/use-landing-about.api";

export const LandingAbout = () => {
  const { data: item } = useLandingAbout();

  if (!item) {
    return null;
  }

  return (
    <section aria-label="معرفی پلتفرم" className="mx-auto w-full max-w-md">
      <AboutContent item={item} />
    </section>
  );
};
