import { Suspense } from "react";

import { ServiceOfferingsListPageView } from "@/features/service-providers";

export default function ServicesDroneListPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingsListPageView category="DRONE" />
    </Suspense>
  );
}
