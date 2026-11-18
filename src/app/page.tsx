import { Suspense } from "react";

import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingHomeSkeleton } from "@/features/home/components/landing-home-skeleton";
import { LandingPageContent } from "@/features/home/components/landing-page-content";
import { loadLandingInitialData } from "@/features/home/landing-initial-data.server";

export const revalidate = 60;

const LandingBootstrapContent = async () => {
  const initialData = await loadLandingInitialData();
  return <LandingPageContent {...initialData} />;
};

const Home = () => {
  return (
    <>
      <AppHeaderWithSuspense leadingType="search" showFloatingSupportOnHome />
      <Suspense fallback={<LandingHomeSkeleton includeChromeSpacers={false} />}>
        <LandingBootstrapContent />
      </Suspense>
      <MobileTabBarWithSuspense />
    </>
  );
};

export default Home;
