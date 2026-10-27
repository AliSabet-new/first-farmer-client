import type { Metadata } from "next";

import { ServiceProviderPublicPageView } from "@/features/service-providers";
import { listingDetailMetadata } from "@/lib/seo/detail-metadata";
import { getServiceProviderSeo } from "@/lib/seo/listing-seo.server";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const seo = await getServiceProviderSeo(slug);
  return listingDetailMetadata(seo, "خدمات‌دهنده");
}

export default async function ServiceProviderPublicPage({ params }: PageProps) {
  const { slug } = await params;
  return <ServiceProviderPublicPageView slug={slug} />;
}
