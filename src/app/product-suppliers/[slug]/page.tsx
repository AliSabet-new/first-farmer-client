import { Suspense } from "react";

import { BusinessDetailView } from "@/features/businesses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <BusinessDetailView slug={slug} kind="PRODUCT" />
    </Suspense>
  );
}
