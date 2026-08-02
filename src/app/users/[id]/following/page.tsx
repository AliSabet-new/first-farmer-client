import { FollowingHubPageView } from "@/features/follows/components/following-hub-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserFollowingPage({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);
  return (
    <FollowingHubPageView
      userId={Number.isFinite(userId) ? userId : undefined}
      title="دنبال‌شونده‌ها"
    />
  );
}
