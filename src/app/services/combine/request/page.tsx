import { Suspense } from "react";

import { ServiceRequestPageView } from "@/features/service-providers";

export default function ServicesCombineRequestPage() {
  return (
    <Suspense fallback={null}>
      <ServiceRequestPageView category="COMBINE" />
    </Suspense>
  );
}
