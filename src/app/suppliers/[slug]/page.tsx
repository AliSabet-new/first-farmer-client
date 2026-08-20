import { BusinessDetailView } from "@/features/businesses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SupplierDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <BusinessDetailView slug={slug} kind="PRODUCT" />;
}
