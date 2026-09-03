import { redirect } from "next/navigation";

import { BusinessDetailView } from "@/features/businesses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function InputsSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "apply") redirect("/inputs-suppliers/apply");
  if (slug === "request") redirect("/inputs-suppliers/request");
  return <BusinessDetailView slug={slug} kind="INPUTS" />;
}
