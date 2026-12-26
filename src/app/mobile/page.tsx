import { AppHeaderWithSuspense } from "@/components/app-header";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { MobileHomeClient } from "@/features/home/components/mobile-home-client.view";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata = {
  ...noIndexMetadata,
  title: "اول‌کشاورز",
};

/**
 * Home-identical shell for the mobile app. Landing payloads live in
 * IndexedDB and stay until a successful refetch replaces them.
 */
const MobileHomePage = () => {
  return (
    <>
      <AppHeaderWithSuspense leadingType="search" showFloatingSupportOnHome />
      <MobileHomeClient />
      <MobileTabBarWithSuspense />
    </>
  );
};

export default MobileHomePage;
