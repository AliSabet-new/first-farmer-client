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

import { APPLY_SUPPLIER_ICON } from "@/features/suppliers/supplier-marketplace-icons";
import { APPLY_SERVICE_PROVIDER_ICON } from "@/features/service-providers/service-providers.icons";
import {
  SERVICE_PROVIDERS_APPLY_INTRO_PATH,
} from "@/features/service-providers/service-providers.routes";

export const COMING_SOON_SERVICE_HREFS = new Set([
  "/equipment/new",
]);

export const isComingSoonService = (href: string) =>
  COMING_SOON_SERVICE_HREFS.has(href);

export type ServicesQuickAction = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon?: LucideIcon;
  iconSrc?: string;
  requiresAuth?: boolean;
  badgeLabel?: string;
  disable?: boolean;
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
  disable?: boolean;
};

export const SERVICES_QUICK_ACTIONS: ServicesQuickAction[] = [
  {
    id: "apply-supplier",
    title: "ثبت‌نام تأمین‌کننده",
    subtitle: "محصول، نهاده یا تجهیزات — درخواست عضویت",
    href: "/suppliers/apply-intro",
    iconSrc: APPLY_SUPPLIER_ICON,
    requiresAuth: true,
  },
  {
    id: "apply-service-provider",
    title: "ثبت‌نام خدمات‌دهنده",
    subtitle: "پهپاد، کمباین یا آزمایشگاه — بدون فروش کالا",
    href: SERVICE_PROVIDERS_APPLY_INTRO_PATH,
    iconSrc: APPLY_SERVICE_PROVIDER_ICON,
    requiresAuth: true,
  },
  {
    id: "service-drone",
    title: "پهپاد / سم‌پاشی",
    subtitle: "نقشه زنده خدمات‌دهندگان پهپاد",
    href: "/services/drone/map",
    icon: MapPinned,
  },
  {
    id: "service-combine",
    title: "کمباین",
    subtitle: "نقشه زنده خدمات‌دهندگان کمباین",
    href: "/services/combine/map",
    icon: MapPinned,
  },
  {
    id: "service-lab",
    title: "آزمایشگاه",
    subtitle: "فهرست مراکز آزمایشگاهی",
    href: "/services/lab",
    icon: BarChart3,
  },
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
