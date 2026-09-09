import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { ServiceCalendarManagePageView } from "@/features/service-providers";

export default function ServiceCalendarManagePage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        }
      >
        <ServiceCalendarManagePageView />
      </Suspense>
    </main>
  );
}
