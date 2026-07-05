import { Suspense } from "react";

import { ArticleDetailView } from "@/features/articles/article-detail.view";
import { ArticleDetailShimmer } from "@/features/articles/components/article-detail-shimmer.view";

type ArticleDetailPageProps = {
  params: Promise<{ id: string }>;
};

function ArticleDetailPageContent({ articleId }: { articleId: number }) {
  return <ArticleDetailView articleId={articleId} />;
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { id } = await params;
  const articleId = Number(id);

  if (!Number.isFinite(articleId) || articleId <= 0) {
    return null;
  }

  return (
    <Suspense fallback={<ArticleDetailShimmer />}>
      <ArticleDetailPageContent articleId={articleId} />
    </Suspense>
  );
}
