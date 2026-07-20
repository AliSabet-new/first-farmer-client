import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  CopyPlus,
  DownloadCloud,
  HelpCircle,
  Info,
  MapPinned,
  PackagePlus,
  Phone,
  Tractor,
} from "lucide-react";

import { DRONE_ICON_SRC } from "@/components/drone-icon";

export type ServicesQuickAction = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon?: LucideIcon;
  iconSrc?: string;
  requiresAuth?: boolean;
  badgeLabel?: string;
};

export type ServicesLinkItem = {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  icon?: LucideIcon;
  iconSrc?: string;
  highlight?: boolean;
  ctaLabel?: string;
  badgeLabel?: string;
};

export const SERVICES_QUICK_ACTIONS: ServicesQuickAction[] = [
  {
    id: "new-product",
    title: "ثبت محصول جدید",
    subtitle: "معرفی رایگان محصولات کشاورزی به بازار",
    href: "/products/new",
    icon: PackagePlus,
    requiresAuth: true,
  },
  {
    id: "new-ad",
    title: "ثبت آگهی جدید",
    subtitle: "ثبت آگهی‌های کشاورزی بدون هزینه",
    href: "/ads/new",
    icon: CopyPlus,
    requiresAuth: true,
  },
  {
    id: "equipment-drone",
    title: "خدمات پهپاد",
    subtitle: "سم‌پاشی، پایش و نقشه‌برداری نزدیک شما",
    href: "/equipment/drone",
    iconSrc: DRONE_ICON_SRC,
    badgeLabel: "جدید",
  },
  {
    id: "equipment-combine",
    title: "خدمات کمباین",
    subtitle: "برداشت و اجاره کمباین نزدیک شما",
    href: "/equipment/combine",
    icon: Tractor,
    badgeLabel: "جدید",
  },
];

export const SERVICES_APP_LINK: ServicesLinkItem = {
  id: "download",
  title: "دانلود اپلیکیشن اول‌کشاورز",
  subtitle: "نسخه اندروید",
  href: "/download",
  icon: DownloadCloud,
  highlight: true,
  ctaLabel: "دانلود مستقیم",
};

export const SERVICES_ANALYTICS_LINK: ServicesLinkItem = {
  id: "analytics",
  title: "داده‌ها و تحلیل بازار منطقه‌ای",
  subtitle: "بررسی وضعیت تولید و فروش محصولات کشاورزی",
  href: "/analytics",
  icon: BarChart3,
};

export const SERVICES_MAP_LINK: ServicesLinkItem = {
  id: "map",
  title: "نقشه محصولات",
  subtitle: "آخرین محصولات روی نقشه با خوشه‌بندی و مسیریابی",
  href: "/map",
  icon: MapPinned,
};

export const SERVICES_EQUIPMENT_MAP_LINK: ServicesLinkItem = {
  id: "equipment-drone-map",
  title: "نقشه پهپادها",
  subtitle: "نزدیک‌ترین پهپادها بر اساس موقعیت شما",
  href: "/equipment/drone/map",
  iconSrc: DRONE_ICON_SRC,
  badgeLabel: "جدید",
};

export const SERVICES_EQUIPMENT_COMBINE_MAP_LINK: ServicesLinkItem = {
  id: "equipment-combine-map",
  title: "نقشه کمباین‌ها",
  subtitle: "نزدیک‌ترین کمباین‌ها بر اساس موقعیت شما",
  href: "/equipment/combine/map",
  icon: Tractor,
  badgeLabel: "جدید",
};

export const SERVICES_SUPPORT_LINKS: ServicesLinkItem[] = [
  {
    id: "hints",
    title: "راهنمای اول‌کشاورز",
    href: "/hints",
    icon: HelpCircle,
  },
  {
    id: "contact",
    title: "تماس با پشتیبانی",
    subtitle: "۰۷۱-۳۳۷۰۸۲۱۱",
    href: "/contact",
    icon: Phone,
  },
  {
    id: "about",
    title: "درباره اول‌کشاورز",
    href: "/about",
    icon: Info,
  },
];
