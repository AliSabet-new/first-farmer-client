import { redirect } from "next/navigation";

import { BusinessDetailView } from "@/features/businesses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EquipmentSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "apply") redirect("/equipment-suppliers/apply");
  if (slug === "request") redirect("/equipment-suppliers/request");
  return <BusinessDetailView slug={slug} kind="EQUIPMENT" />;
}
