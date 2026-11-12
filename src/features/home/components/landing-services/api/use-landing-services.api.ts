import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";

import type {
  LandingServicesApiItem,
  LandingServicesApiResponse,
  LandingServicesSection,
} from "@/features/home/components/landing-services/api/landing-services.types";

export const normalizeLandingServices = (data?: {
  title?: string;
  items?: LandingServicesApiItem[];
} | null): LandingServicesSection => ({
  title: data?.title ?? "خدمات",
  items: (data?.items ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    href: item.href,
    iconKey: item.iconKey,
    description: item.description ?? null,
    count: item.count ?? null,
  })),
});

export const fetchLandingServices = async (): Promise<LandingServicesSection> => {
  const response = await landingGet<LandingServicesApiResponse>("/landing/services");
  return normalizeLandingServices(response?.data);
};

export const useLandingServices = (initialData?: LandingServicesSection) => {
  return useQuery({
    queryKey: ["landing", "services"],
    queryFn: fetchLandingServices,
    ...(initialData !== undefined
      ? withLandingCache(initialData)
      : withLandingCache()),
    staleTime: 1000 * 60 * 60 * 24,
  });
};
