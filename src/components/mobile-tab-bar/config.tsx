import { Image } from "@/components/app-image";
import { FaUser } from "react-icons/fa6";
import { RiApps2AiFill } from "react-icons/ri";
import { IoIosChatbubbles } from "react-icons/io";

import type { HubAction, TabItem } from "@/components/mobile-tab-bar/types";
import {
  APPLY_SUPPLIER_ICON,
  PRODUCT_SUPPLIERS_ICON,
} from "@/features/suppliers/supplier-marketplace-icons";
import { APPLY_SERVICE_PROVIDER_ICON } from "@/features/service-providers/service-providers.icons";
import { SERVICE_PROVIDERS_APPLY_INTRO_PATH } from "@/features/service-providers/service-providers.routes";

const INACTIVE_ICON_COLOR = "#64748b";
const ACTIVE_ICON_COLOR = "#15803d";
const ICON_SIZE = 21;

const HomeLogoIcon = ({ active = false }: { active?: boolean }) => (
  <Image
    src={active ? "/icons/active-logo.webp" : "/icons/not-active-logo.webp"}
    alt=""
    width={ICON_SIZE}
    height={ICON_SIZE}
    className={
      active
        ? "size-6.25 rounded-full object-cover"
        : "size-6.25 rounded-full object-cover opacity-80"
    }
    priority
  />
);

export const DEFAULT_TAB_ITEMS: TabItem[] = [
  {
    id: "home",
    label: "خانه",
    href: "/",
    icon: <HomeLogoIcon />,
    activeIcon: <HomeLogoIcon active />,
  },
  {
    id: "services",
    label: "خدمات",
    href: "/services",
    icon: <RiApps2AiFill size={ICON_SIZE} fill={INACTIVE_ICON_COLOR} />,
    activeIcon: <RiApps2AiFill size={ICON_SIZE} fill={ACTIVE_ICON_COLOR} />,
  },
  {
    id: "chats",
    label: "پیام‌ها",
    href: "/chats",
    icon: <IoIosChatbubbles size={ICON_SIZE} fill={INACTIVE_ICON_COLOR} />,
    activeIcon: <IoIosChatbubbles size={ICON_SIZE} fill={ACTIVE_ICON_COLOR} />,
    badgeKey: "unseen-messages",
    requiresAuth: true,
  },
  {
    id: "profile",
    label: "اول‌کشاورز من",
    href: "/profile",
    icon: <FaUser size={ICON_SIZE} fill={INACTIVE_ICON_COLOR} />,
    activeIcon: <FaUser size={ICON_SIZE} fill={ACTIVE_ICON_COLOR} />,
    requiresAuth: true,
  },
];

/** BottomNavigationPlus — home, services, profile only (no search). */
export const BOTTOM_NAV_PLUS_TAB_ITEMS: TabItem[] = DEFAULT_TAB_ITEMS.filter(
  (item) =>
    item.id === "home" || item.id === "services" || item.id === "profile",
);

export const DEFAULT_HUB_ACTIONS: HubAction[] = [
  {
    id: "product",
    title: "محصول جدید",
    description: "زراعی، باغی و دامی",
    href: "/products/new",
    requiresAuth: true,
    iconSrc: "/icons/products.webp",
    tone: "emerald",
  },
  {
    id: "ad",
    title: "آگهی جدید",
    description: "نهاده و ماشین‌آلات",
    href: "/ads/new",
    requiresAuth: true,
    iconSrc: "/icons/ads.webp",
    tone: "amber",
  },
  {
    id: "supply-request",
    title: "درخواست تأمین",
    description: "نیاز محصول یا نهاده",
    requiresAuth: true,
    iconSrc: PRODUCT_SUPPLIERS_ICON,
    tone: "sky",
    step: "request-kind",
    disable: true,
  },
  {
    id: "apply-supplier",
    title: "ثبت‌نام تأمین‌کننده",
    description: "محصول، نهاده یا تجهیزات",
    requiresAuth: true,
    iconSrc: APPLY_SUPPLIER_ICON,
    tone: "primary",
    step: "apply-kind",
  },
  {
    id: "apply-service-provider",
    title: "ثبت‌نام خدمات‌دهنده",
    description: "پهپاد، کمباین یا آزمایشگاه",
    requiresAuth: true,
    iconSrc: APPLY_SERVICE_PROVIDER_ICON,
    tone: "sky",
    step: "apply-service-category",
    authRedirectHref: SERVICE_PROVIDERS_APPLY_INTRO_PATH,
  },
];

export const MOBILE_TAB_BAR_DEFAULTS = {
  fabLabel: "ثبت",
  fabIconSrc: "/icons/192.png",
  fabAriaLabel:
    "ثبت محصول، آگهی، درخواست تأمین، عضویت تأمین‌کننده یا خدمات‌دهنده",
  hubTitle: "فروش، تأمین و خدمات",
  hubDescription:
    "محصول یا آگهی عرضه کنید، تأمین‌کننده شوید یا خدمات‌دهنده ثبت‌نام کنید",
  hubQueryKey: "hub",
  maxWidth: "max-w-md",

} as const;
