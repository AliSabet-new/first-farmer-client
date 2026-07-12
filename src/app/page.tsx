import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { LandingBanner } from "@/features/home/components/landing-banner";
import { LandingSearchBar } from "@/features/home/components/landing-search-bar";
import { LandingMapPromo } from "@/features/home/components/landing-map-promo";
import { LandingMarketPrices } from "@/features/home/components/landing-market-prices";
import { LandingOwnerProducts } from "@/features/home/components/landing-owner-products";
import { LandingAds } from "@/features/home/components/landing-ads";
import { LandingSpecialSales } from "@/features/home/components/landing-special-sales";
import { LandingServices } from "@/features/home/components/landing-services";
import { LandingNews } from "@/features/home/components/landing-news";
import { LandingEvents } from "@/features/home/components/landing-events";
import { LandingPromoBanners } from "@/features/home/components/landing-promo-banners";
import { LandingAbout } from "@/features/home/components/landing-about";

const Home = async () => {
  return (
    <>
      <AppHeaderWithSuspense showFloatingSupportOnHome />

      <main className="mx-auto min-h-dvh w-full max-w-md pt-16 pb-28">
        <LandingSearchBar />
        <LandingBanner />
        <LandingServices />
        <LandingOwnerProducts />
        <LandingMarketPrices />
        <LandingSpecialSales />
        <LandingAds />
        <LandingMapPromo />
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
