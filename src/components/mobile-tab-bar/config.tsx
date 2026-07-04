import { AiFillHome } from "react-icons/ai";
import { FaUser } from "react-icons/fa6";
import { RiApps2AiFill, RiSearchLine } from "react-icons/ri";

import type {
  HubAction,
  TabItem,
} from "@/components/mobile-tab-bar/types";

const ACTIVE_ICON_COLOR = "#1d6745";

export const DEFAULT_TAB_ITEMS: TabItem[] = [
  {
    id: "home",
    label: "خانه",
    href: "/",
    icon: <AiFillHome size={20} fill="white" />,
    activeIcon: <AiFillHome size={20} fill={ACTIVE_ICON_COLOR} />,
  },
  {
    id: "services",
    label: "خدمات",
    href: "/services",
    icon: <RiApps2AiFill size={20} fill="white" />,
    activeIcon: (
      <RiApps2AiFill className="size-5 text-[#1d6745]" />
    ),
  },
  {
    id: "search",
    label: "جستجو",
    href: "/search",
    icon: <RiSearchLine size={20} fill="white" />,
    activeIcon: <RiSearchLine size={20} fill={ACTIVE_ICON_COLOR} />,
  },
  {
    id: "profile",
    label: "اول‌کشاورز من",
    href: "/profile",
    icon: <FaUser size={20} fill="white" />,
    activeIcon: <FaUser size={20} fill={ACTIVE_ICON_COLOR} />,
    badgeKey: "unseen-messages",
  },
];

/** BottomNavigationPlus — home, services, profile only (no search). */
export const BOTTOM_NAV_PLUS_TAB_ITEMS: TabItem[] = DEFAULT_TAB_ITEMS.filter(
  (item) => item.id === "home" || item.id === "services" || item.id === "profile",
);

export const DEFAULT_HUB_ACTIONS: HubAction[] = [
  {
    id: "product",
    title: "محصول جدید",
    description: "محصولات زراعی، باغی و ...",
    href: "/land/new",
    requiresAuth: true,
    authRedirectHref: "/auth/signout",
  },
  {
    id: "ad",
    title: "آگهی جدید",
    description: "نهاده، ماشین‌آلات و ...",
    href: "/ads/new",
    requiresAuth: true,
    authRedirectHref: "/auth/signout",
  },
];

export const MOBILE_TAB_BAR_DEFAULTS = {
  fabLabel: "ثبت",
  fabIconSrc: "/icons/192.png",
  fabAriaLabel: "منوی ثبت آگهی و محصول",
  hubTitle: "ثبت در اول‌کشاورز",
  hubDescription: "آگهی یا محصول خود را ثبت کنید",
  hubQueryKey: "hub",
  maxWidth: "max-w-md",
} as const;
