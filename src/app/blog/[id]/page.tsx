import { Suspense } from "react";
import { notFound } from "next/navigation";

import { BlogDetailView } from "@/features/blog/blog-detail.view";
import { BlogDetailShimmer } from "@/features/blog/components/blog-detail-shimmer.view";

type BlogDetailPageProps = {
  params: Promise<{ id: string }>;
};

function BlogDetailPageContent({ postId }: { postId: number }) {
  return <BlogDetailView postId={postId} />;
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { id } = await params;
  const postId = Number(id);

  if (!Number.isFinite(postId) || postId <= 0) {
    notFound();
  }

  return (
    <Suspense fallback={<BlogDetailShimmer />}>
      <BlogDetailPageContent postId={postId} />
    </Suspense>
  );
}
