import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  Map,
  Megaphone,
  Newspaper,
  Package,
  Plane,
  Sparkles,
  Sprout,
  Store,
  Tractor,
  TrendingUp,
  UserPlus,
  FlaskConical,
  Leaf,
  Video,
  Wheat,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const LINE_ICONS: Record<LandingShortcutIconKey, LucideIcon> = {
  product: Package,
  ads: Megaphone,
  price: TrendingUp,
  news: Newspaper,
  videos: Video,
  magazine: BookOpen,
  articles: BookOpen,
  events: Calendar,
  applySupplier: UserPlus,
  applyServiceProvider: UserPlus,
  applyProductSupplier: Building2,
  applyInputsSupplier: Sprout,
  applyEquipmentSupplier: Wrench,
  equipmentSuppliers: Wrench,
  specials: Sparkles,
  productsMap: Map,
  analytics: BarChart3,
  suppliers: Store,
  productSuppliers: Wheat,
  inputsSuppliers: Sprout,
  equipmentDrone: Plane,
  equipmentCombine: Tractor,
  equipmentLab: FlaskConical,
  equipmentGreenhouse: Leaf,
};

type ShortcutLineIconProps = {
  iconKey: LandingShortcutIconKey;
  className?: string;
};

export const ShortcutLineIcon = ({ iconKey, className }: ShortcutLineIconProps) => {
  const Icon = LINE_ICONS[iconKey] ?? Package;

  return (
    <Icon
      className={cn("size-[18px] shrink-0", className)}
      strokeWidth={1.75}
      aria-hidden
    />
  );
};
