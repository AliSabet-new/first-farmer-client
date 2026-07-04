import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingBanner } from "@/features/home/components/landing-banner";
import { LandingMapPromo } from "@/features/home/components/landing-map-promo";
import { LandingMarketPrices } from "@/features/home/components/landing-market-prices";
import { LandingOwnerProducts } from "@/features/home/components/landing-owner-products";
import { LandingAds } from "@/features/home/components/landing-ads";
import { LandingSpecialSales } from "@/features/home/components/landing-special-sales";
import { LandingServices } from "@/features/home/components/landing-services";
import { LandingMedia } from "@/features/home/components/landing-media";
import { LandingNews } from "@/features/home/components/landing-news";
import { LandingEvents } from "@/features/home/components/landing-events";
import { LandingPromoBanners } from "@/features/home/components/landing-promo-banners";
import { LandingAbout } from "@/features/home/components/landing-about";

const Home = async () => {
  return (
    <>
      <AppHeaderWithSuspense showFloatingSupportOnHome />

      <main className="pt-16">
        <LandingBanner />
        <LandingServices />
        <LandingMarketPrices />
        <LandingOwnerProducts />
        <LandingMapPromo />
        <LandingAds />
        <LandingSpecialSales />
        <LandingMedia />
        <LandingNews />
        <LandingEvents />
        <LandingPromoBanners />
        <LandingAbout />
      </main>

      <MobileTabBarWithSuspense />
    </>
  );
};

export default Home;
