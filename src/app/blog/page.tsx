import { Suspense } from "react";

import { BlogFeedView } from "@/features/blog/blog-feed.view";
import { BlogFeedShimmer } from "@/features/blog/components/blog-feed-shimmer.view";

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogFeedShimmer />}>
      <BlogFeedView />
    </Suspense>
  );
}
