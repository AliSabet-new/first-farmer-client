"use client";

import { LandingMobilePageContent } from "@/features/home/components/landing-mobile-page-content.view";
import { LandingIdbCacheProvider } from "@/features/home/landing-idb/landing-idb-cache-provider";

export const MobileHomeCached = () => {
  return (
    <LandingIdbCacheProvider>
      <LandingMobilePageContent />
    </LandingIdbCacheProvider>
  );
};
