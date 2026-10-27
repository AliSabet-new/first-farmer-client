import type { Metadata } from "next";

import { APP_NAME, getSiteOriginSync } from "@/lib/seo/site-origin";

export const noIndexMetadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
};

export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
}: PageMetadataInput): Metadata {
  const origin = getSiteOriginSync();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${origin}${normalizedPath}`;
  const ogImage = image || `${origin}/512.png`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: APP_NAME,
      locale: "fa_IR",
      type,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
