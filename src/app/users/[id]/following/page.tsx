import { FollowListPageView } from "@/features/follows/components/follow-list-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserFollowingPage({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);
  return (
    <FollowListPageView
      kind="following"
      userId={Number.isFinite(userId) ? userId : undefined}
      title="دنبال‌شونده‌ها"
    />
  );
}
