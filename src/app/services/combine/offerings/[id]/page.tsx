import { Suspense } from "react";

import { ServiceOfferingDetailPageView } from "@/features/service-providers";

export default function ServicesCOMBINEOfferingDetailPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingDetailPageView category="COMBINE" />
    </Suspense>
  );
}
