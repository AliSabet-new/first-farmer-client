import { ServiceProviderPublicPageView } from "@/features/service-providers";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ServiceProviderPublicPage({ params }: PageProps) {
  const { slug } = await params;
  return <ServiceProviderPublicPageView slug={slug} />;
}
