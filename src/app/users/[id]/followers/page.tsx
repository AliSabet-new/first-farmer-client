import { FollowListPageView } from "@/features/follows/components/follow-list-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserFollowersPage({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);
  return (
    <FollowListPageView
      kind="followers"
      userId={Number.isFinite(userId) ? userId : undefined}
      title="دنبال‌کننده‌ها"
    />
  );
}
