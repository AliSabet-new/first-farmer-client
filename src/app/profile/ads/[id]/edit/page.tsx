import { AdCreatePageView } from "@/features/ads/create/ad-create-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileAdEditPage({ params }: PageProps) {
  const { id } = await params;
  return <AdCreatePageView editAdId={Number(id)} />;
}
