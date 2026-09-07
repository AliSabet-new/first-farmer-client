import { Suspense } from "react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import {
  ProfilePageShimmer,
  ProfilePageView,
} from "@/features/profile/profile-page.view";

const ProfilePage = () => {
  return (
    <>
      <Suspense fallback={<ProfilePageShimmer />}>
        <ProfilePageView />
      </Suspense>
      <MobileTabBarWithSuspense />
    </>
  );
};

export default ProfilePage;
