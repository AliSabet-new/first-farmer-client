import { Suspense } from "react";

import { ProfileServiceRequestsHubView } from "@/features/marketplace/profile-service-requests-hub.view";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileServiceRequestsPage() {
  return (
    <Suspense
      fallback={
        <div
          className="mx-auto min-h-dvh w-full max-w-md space-y-3 bg-background px-4 py-5"
          dir="rtl"
        >
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      }
    >
      <ProfileServiceRequestsHubView />
    </Suspense>
  );
}
