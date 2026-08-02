import { BusinessFollowersPageView } from "@/features/business-follows/components/business-followers-page.view";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BusinessFollowersPage({ params }: PageProps) {
  const { slug } = await params;
  return <BusinessFollowersPageView slug={slug} />;
}
