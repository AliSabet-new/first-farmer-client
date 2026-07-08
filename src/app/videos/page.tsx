import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { VideosPageView } from "@/features/video/components/videos-page.view";

const VideosPageFallback = () => (
  <div className="min-h-screen w-full bg-black pb-20">
    <div className="mx-auto w-full max-w-md">
      <div className="border-b border-gray-800 px-3 py-3">
        <Skeleton className="mx-auto h-5 w-24 rounded-md bg-gray-800" />
      </div>
      <Skeleton className="aspect-video w-full rounded-none bg-gray-900" />
      <div className="space-y-2 p-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-18 w-full rounded-md" />
        ))}
      </div>
    </div>
  </div>
);

const VideosPage = () => {
  return (
    <Suspense fallback={<VideosPageFallback />}>
      <VideosPageView />
    </Suspense>
  );
};

export default VideosPage;
