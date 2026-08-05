import { Suspense } from "react";

import { ArticlesFeedView } from "@/features/articles/articles-feed.view";
import { ArticlesFeedShimmer } from "@/features/articles/components/articles-feed-shimmer.view";

export default function ArticlesPage() {
  return (
    <Suspense fallback={<ArticlesFeedShimmer />}>
      <ArticlesFeedView />
    </Suspense>
  );
}
