import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingMediaApiResponse,
  LandingMediaSection,
} from "@/features/home/components/landing-media/api/landing-media.types";

export const useLandingMedia = () => {
  return useQuery({
    queryKey: ["landing", "media"],
    queryFn: async () => {
      if (!API_URL) {
        return { title: "رسانه", items: [] } satisfies LandingMediaSection;
      }

      const response = await apiRequest<undefined, LandingMediaApiResponse>(
        `${API_URL}/landing/media`,
        "GET",
      );

      const data = response.data;

      return {
        title: data?.title ?? "رسانه",
        items: (data?.items ?? []).map((item) => ({
          id: item.id,
          title: item.title,
          href: item.href,
          iconKey: item.iconKey,
          description: item.description ?? null,
        })),
      } satisfies LandingMediaSection;
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
};
