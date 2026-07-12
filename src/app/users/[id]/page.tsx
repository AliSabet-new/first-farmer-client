import { PublicUserProfilePageView } from "@/features/follows/components/public-user-profile-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PublicUserPage({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);
  return <PublicUserProfilePageView userId={Number.isFinite(userId) ? userId : 0} />;
}
