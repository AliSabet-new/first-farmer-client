import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type {
  LandingServicesApiResponse,
  LandingServicesSection,
} from "@/features/home/components/landing-services/api/landing-services.types";

export const useLandingServices = () => {
  return useQuery({
    queryKey: ["landing", "services"],
    queryFn: async () => {
      if (!API_URL) {
        return { title: "خدمات", items: [] } satisfies LandingServicesSection;
      }

      const response = await apiRequest<undefined, LandingServicesApiResponse>(
        `${API_URL}/landing/services`,
        "GET",
      );

      const data = response.data;

      return {
        title: data?.title ?? "خدمات",
        items: (data?.items ?? []).map((item) => ({
          id: item.id,
          title: item.title,
          href: item.href,
          iconKey: item.iconKey,
          description: item.description ?? null,
          count: item.count ?? null,
        })),
      } satisfies LandingServicesSection;
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
};
