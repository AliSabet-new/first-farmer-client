import { redirect } from "next/navigation";

import { blogPodcastGroupPath } from "@/features/blog/api/blog.utils";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Legacy blog nested path → top-level podcast group page */
export default async function BlogPodcastGroupRedirectPage({ params }: PageProps) {
  const { slug } = await params;
  redirect(blogPodcastGroupPath(decodeURIComponent(slug)));
}
