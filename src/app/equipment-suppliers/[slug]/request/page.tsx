import { Suspense } from "react";

import { DirectSupplyRequestPageView } from "@/features/marketplace/direct-supply-request-page.view";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EquipmentSupplierBusinessRequestPage({
  params,
}: PageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <DirectSupplyRequestPageView slug={slug} stack="EQUIPMENT" />
    </Suspense>
  );
}
