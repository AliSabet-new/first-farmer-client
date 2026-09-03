import { redirect } from "next/navigation";

import { BusinessDetailView } from "@/features/businesses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "apply") redirect("/product-suppliers/apply");
  if (slug === "request") redirect("/product-suppliers/request");
  return <BusinessDetailView slug={slug} kind="PRODUCT" />;
}
