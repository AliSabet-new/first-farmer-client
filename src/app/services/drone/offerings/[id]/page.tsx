import { Suspense } from "react";

import { ServiceOfferingDetailPageView } from "@/features/service-providers";

export default function ServicesDRONEOfferingDetailPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingDetailPageView category="DRONE" />
    </Suspense>
  );
}
