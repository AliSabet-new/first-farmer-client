import type { Metadata } from "next";

import type { ListingSeoSource } from "@/lib/seo/listing-seo.server";
import { pageMetadata } from "@/lib/seo/metadata";
import { APP_NAME, getAppOrigin } from "@/lib/seo/site-origin";

export async function listingDetailMetadata(
  source: ListingSeoSource | null,
  fallbackTitle: string,
): Promise<Metadata> {
  if (!source) {
    return { title: fallbackTitle };
  }

  const origin = await getAppOrigin();
  const meta = pageMetadata({
    title: source.title,
    description: source.description,
    path: source.path,
    image: source.imageUrl || `${origin}/512.png`,
  });

  return {
    ...meta,
    title: {
      absolute: `${source.title} | ${APP_NAME}`,
    },
  };
}
