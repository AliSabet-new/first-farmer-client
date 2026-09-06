import { Suspense } from "react";

import { ServiceOfferingsListPageView } from "@/features/service-providers";

export default function ServicesLABListPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingsListPageView category="LAB" />
    </Suspense>
  );
}
