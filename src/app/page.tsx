import { AppHeaderWithSuspense } from "@/components/common/app-header";
import { MobileTabBarWithSuspense } from "@/components/common/mobile-tab-bar";

const Home = () => {
  return (
    <>
      <AppHeaderWithSuspense showFloatingSupportOnHome />

<div className="h-[200vh]"></div>
      <MobileTabBarWithSuspense />
    </>
  );
};

export default Home;
