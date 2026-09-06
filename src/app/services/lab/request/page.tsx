import { Suspense } from "react";

import { ServiceRequestPageView } from "@/features/service-providers";

export default function ServicesLabRequestPage() {
  return (
    <Suspense fallback={null}>
      <ServiceRequestPageView category="LAB" />
    </Suspense>
  );
}
