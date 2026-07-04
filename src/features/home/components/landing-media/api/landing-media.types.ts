import type {
  LandingShortcutIconKey,
  LandingShortcutSection,
} from "@/features/home/components/landing-shortcut/types";

export type LandingMediaApiItem = {
  id: string;
  title: string;
  href: string;
  iconKey: LandingShortcutIconKey;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};

export type LandingMediaApiResponse = {
  status: string;
  message: string;
  data: {
    title: string;
    items: LandingMediaApiItem[];
  };
};

export type LandingMediaSection = LandingShortcutSection;
