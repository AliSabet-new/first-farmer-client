import { ServiceJobDetailPageView } from "@/features/service-providers";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ServiceJobDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <ServiceJobDetailPageView jobId={Number(id)} />;
}
