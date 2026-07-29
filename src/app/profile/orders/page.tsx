import { Suspense } from "react";

import { ProfileOrdersPageView } from "@/features/marketplace/profile-orders-page.view";

export default function ProfileOrdersPage() {
  return (
    <Suspense fallback={null}>
      <ProfileOrdersPageView />
    </Suspense>
  );
}
