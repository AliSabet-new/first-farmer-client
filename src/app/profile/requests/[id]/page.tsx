import { RequestDetailPageView } from "@/features/marketplace";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileRequestDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <RequestDetailPageView requestId={Number(id)} />;
}
