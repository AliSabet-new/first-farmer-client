import { ProfileAdManagePageView } from "@/features/profile/listings/manage/components/profile-ad-manage-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileAdManagePage({ params }: PageProps) {
  const { id } = await params;
  return <ProfileAdManagePageView adId={Number(id)} />;
}
