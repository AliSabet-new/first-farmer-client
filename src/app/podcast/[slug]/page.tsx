import { BlogPodcastGroupView } from "@/features/blog/components/podcast-group/blog-podcast-group.view";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PodcastGroupPage({ params }: PageProps) {
  const { slug } = await params;
  return <BlogPodcastGroupView slug={decodeURIComponent(slug)} />;
}
