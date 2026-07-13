import type {
  LandingShortcutIconKey,
  LandingShortcutSection,
} from "@/features/home/components/landing-shortcut/types";

export type LandingServicesApiItem = {
  id: string;
  title: string;
  href: string;
  iconKey: LandingShortcutIconKey;
  description?: string | null;
  countKey?: "ownerProducts" | "classifiedListings" | null;
  count?: number | null;
  sortOrder?: number;
  isActive?: boolean;
};

export type LandingServicesApiResponse = {
  status: string;
  message: string;
  data: {
    title: string;
    items: LandingServicesApiItem[];
    counts: {
      classifiedListings: number;
      ownerProducts: number;
      activeUsers: number;
      advertisements: number;
      properties: number;
    };
  };
};

export type LandingServicesSection = LandingShortcutSection;
