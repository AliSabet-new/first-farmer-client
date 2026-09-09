import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { ServicePresenceManagePageView } from "@/features/service-providers";

export default function ServicePresenceManagePage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        }
      >
        <ServicePresenceManagePageView />
      </Suspense>
    </main>
  );
}
