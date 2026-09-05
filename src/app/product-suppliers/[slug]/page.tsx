import { Suspense } from "react";

import { BusinessDetailView } from "@/features/businesses";
import { SupplyRequestPageView } from "@/features/marketplace/supply-request-page.view";
import { SupplierApplyPageView } from "@/features/suppliers";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Reserved path segments must not be treated as business slugs. */
export default async function ProductSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;

  if (slug === "apply") {
    return (
      <Suspense fallback={null}>
        <SupplierApplyPageView kind="PRODUCT" />
      </Suspense>
    );
  }

  if (slug === "request") {
    return <SupplyRequestPageView stack="PRODUCT" />;
  }

  return <BusinessDetailView slug={slug} kind="PRODUCT" />;
}
