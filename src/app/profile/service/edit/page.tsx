import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { ProfileServiceEditPageView } from "@/features/service-providers/hub/profile-service-edit-page.view";

export default function ProfileServiceEditPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <ProfileServiceEditPageView />
    </Suspense>
  );
}
