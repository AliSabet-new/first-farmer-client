import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogDetailView } from "@/features/blog/blog-detail.view";
import { BlogDetailShimmer } from "@/features/blog/components/blog-detail-shimmer.view";
import {
  getAppOrigin,
  getBlogPostForMetadata,
} from "@/features/blog/api/blog-post.server";

type BlogDetailPageProps = {
  params: Promise<{ id: string }>;
};

function BlogDetailPageContent({ postId }: { postId: number }) {
  return <BlogDetailView postId={postId} />;
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const postId = Number(id);

  if (!Number.isFinite(postId) || postId <= 0) {
    return { title: "مقاله" };
  }

  const [origin, post] = await Promise.all([
    getAppOrigin(),
    getBlogPostForMetadata(postId),
  ]);

  if (!post) {
    return { title: "مقاله یافت نشد" };
  }

  const url = `${origin}/blog/${post.id}`;
  const fallbackImage = `${origin}/512.png`;
  const imageUrl = post.coverImageUrl || fallbackImage;
  const images = [
    {
      url: imageUrl,
      alt: post.title,
      width: 1200,
      height: 630,
    },
  ];

  return {
    title: post.title,
    description: post.description,
    authors: post.authorName ? [{ name: post.authorName }] : undefined,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: "اول‌کشاورز",
      locale: "fa_IR",
      type: "article",
      images,
      ...(post.publishedAt ? { publishedTime: post.publishedAt } : {}),
      ...(post.authorName ? { authors: [post.authorName] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [imageUrl],
    },
  };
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
