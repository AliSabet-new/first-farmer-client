import { Suspense } from "react";

import { ServiceJobsPageView } from "@/features/service-providers";

export default function ServiceJobsPage() {
  return (
    <Suspense fallback={null}>
      <ServiceJobsPageView />
    </Suspense>
  );
}
