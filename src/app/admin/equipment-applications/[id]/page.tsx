import { AdminMembershipApplicationDetailPage } from "@/features/admin/components/admin-membership-application-detail-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  return (
    <AdminMembershipApplicationDetailPage
      kind="EQUIPMENT"
      applicationId={Number(id)}
    />
  );
}
