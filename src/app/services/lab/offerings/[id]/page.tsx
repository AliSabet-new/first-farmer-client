import { Suspense } from "react";

import { ServiceOfferingDetailPageView } from "@/features/service-providers";

export default function ServicesLABOfferingDetailPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingDetailPageView category="LAB" />
    </Suspense>
  );
}
