import { ProfileProductManagePageView } from "@/features/profile/listings/manage/components/profile-product-manage-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileProductManagePage({ params }: PageProps) {
  const { id } = await params;
  return <ProfileProductManagePageView productId={Number(id)} />;
}
