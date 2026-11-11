import { Suspense } from "react";

import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingPageContent } from "@/features/home/components/landing-page-content";
import { loadLandingInitialData } from "@/features/home/landing-initial-data.server";

const LandingWithData = async () => {
  const initialData = await loadLandingInitialData();
  return <LandingPageContent {...initialData} />;
};

const Home = () => {
  return (
    <>
      <AppHeaderWithSuspense leadingType="search" showFloatingSupportOnHome />
      <Suspense fallback={<LandingPageContent />}>
        <LandingWithData />
      </Suspense>
      <MobileTabBarWithSuspense />
    </>
  );
};

export default Home;
