import { Suspense } from "react";

import { ServicePresenceManagePageView } from "@/features/service-providers";

export default function MeServicePresencePage() {
  return (
    <Suspense fallback={null}>
      <ServicePresenceManagePageView />
    </Suspense>
  );
}
