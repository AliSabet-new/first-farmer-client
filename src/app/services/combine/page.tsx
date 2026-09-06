import { Suspense } from "react";

import { ServiceOfferingsListPageView } from "@/features/service-providers";

export default function ServicesCombineListPage() {
  return (
    <Suspense fallback={null}>
      <ServiceOfferingsListPageView category="COMBINE" />
    </Suspense>
  );
}
