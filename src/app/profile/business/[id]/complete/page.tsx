import { SupplierStage2CompletePageView } from "@/features/trust/components/supplier-stage2-complete-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileBusinessCompletePage({ params }: PageProps) {
  const { id } = await params;
  const businessId = Number(id);

  return (
    <SupplierStage2CompletePageView businessId={Number.isFinite(businessId) ? businessId : 0} />
  );
}
