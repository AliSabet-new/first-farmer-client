import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingPageContent } from "@/features/home/components/landing-page-content";
import { loadLandingInitialData } from "@/features/home/landing-initial-data.server";

export const revalidate = 60;

const Home = async () => {
  const initialData = await loadLandingInitialData();

  return (
    <>
      <AppHeaderWithSuspense leadingType="search" showFloatingSupportOnHome />
      <LandingPageContent {...initialData} />
      <MobileTabBarWithSuspense />
    </>
  );
};

export default Home;
