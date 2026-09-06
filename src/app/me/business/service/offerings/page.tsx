import { Suspense } from "react";

import { ServiceOfferingsManagePageView } from "@/features/service-providers";

export default function MeServiceOfferingsPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingsManagePageView />
    </Suspense>
  );
}
