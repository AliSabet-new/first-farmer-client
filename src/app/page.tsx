import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingPageContent } from "@/features/home/components/landing-page-content";

export const revalidate = 60;

/**
 * Header + tabs outside any bootstrap wait. LandingPageContent is an RSC
 * shell with nested Suspense (stories / LCP banner / mid+below).
 */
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
