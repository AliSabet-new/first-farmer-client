import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { AdCreatePageView } from "@/features/ads/create/ad-create-page.view";

const AdCreatePage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <AdCreatePageView />
    </Suspense>
  );
};

export default AdCreatePage;
