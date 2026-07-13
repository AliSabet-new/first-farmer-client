import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingPageContent } from "@/features/home/components/landing-page-content";

const Home = () => {
  return (
    <>
      <AppHeaderWithSuspense leadingType="search" showFloatingSupportOnHome />
      <LandingPageContent />
      <MobileTabBarWithSuspense />
    </>
  );
};

export default Home;
