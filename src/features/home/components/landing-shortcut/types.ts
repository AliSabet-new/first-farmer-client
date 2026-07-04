export type LandingShortcutIconKey = "product" | "ads" | "price" | "news" | "videos" | "magazine";

export type LandingShortcutItem = {
  id: string;
  title: string;
  href: string;
  iconKey: LandingShortcutIconKey;
  description?: string | null;
  count?: number | null;
};

export type LandingShortcutSection = {
  title: string;
  items: LandingShortcutItem[];
};
