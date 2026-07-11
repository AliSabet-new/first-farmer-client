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
} from "lucide-react";

export type ServicesQuickAction = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
  requiresAuth?: boolean;
};

export type ServicesLinkItem = {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  icon: LucideIcon;
  highlight?: boolean;
  ctaLabel?: string;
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
