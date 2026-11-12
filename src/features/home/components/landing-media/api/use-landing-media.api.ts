import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";

import type {
  LandingMediaApiResponse,
  LandingMediaSection,
} from "@/features/home/components/landing-media/api/landing-media.types";

export const fetchLandingMedia = async (): Promise<LandingMediaSection> => {
  const response = await landingGet<LandingMediaApiResponse>("/landing/media");
  const data = response?.data;

  return {
    title: data?.title ?? "رسانه",
    items: (data?.items ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      href: item.href,
      iconKey: item.iconKey,
      description: item.description ?? null,
    })),
  };
};

export const useLandingMedia = (initialData?: LandingMediaSection) => {
  return useQuery({
    queryKey: ["landing", "media"],
    queryFn: fetchLandingMedia,
    ...(initialData !== undefined
      ? withLandingCache(initialData)
      : withLandingCache()),
    staleTime: 1000 * 60 * 60 * 24,
  });
};
