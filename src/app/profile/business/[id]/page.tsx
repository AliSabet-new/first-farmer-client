import { ProfileBusinessManagePageView } from "@/features/businesses/profile-business-manage-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileBusinessManagePage({ params }: PageProps) {
  const { id } = await params;
  const businessId = Number(id);

  return <ProfileBusinessManagePageView businessId={Number.isFinite(businessId) ? businessId : 0} />;
}
