import { Image } from "@/components/app-image";
import { FaUser } from "react-icons/fa6";
import { RiApps2AiFill, RiSearchLine } from "react-icons/ri";

import type {
  HubAction,
  TabItem,
} from "@/components/mobile-tab-bar/types";

const INACTIVE_ICON_COLOR = "#64748b";
const ACTIVE_ICON_COLOR = "#15803d";
const ICON_SIZE = 21;

const HomeLogoIcon = ({ active = false }: { active?: boolean }) => (
  <Image
    src="/192.png"
    alt=""
    width={ICON_SIZE}
    height={ICON_SIZE}
    className={active ? "size-[21px] rounded-md object-cover" : "size-[21px] rounded-md object-cover opacity-80"}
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
    id: "search",
    label: "جستجو",
    href: "/search",
    icon: <RiSearchLine size={ICON_SIZE} fill={INACTIVE_ICON_COLOR} />,
    activeIcon: <RiSearchLine size={ICON_SIZE} fill={ACTIVE_ICON_COLOR} />,
  },
  {
    id: "profile",
    label: "اول‌کشاورز من",
    href: "/profile",
    icon: <FaUser size={ICON_SIZE} fill={INACTIVE_ICON_COLOR} />,
    activeIcon: <FaUser size={ICON_SIZE} fill={ACTIVE_ICON_COLOR} />,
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
    href: "/products/new",
    requiresAuth: true,
  },
  {
    id: "ad",
    title: "آگهی جدید",
    description: "نهاده، ماشین‌آلات و ...",
    href: "/ads/new",
    requiresAuth: true,
  },
  {
    id: "equipment",
    title: "ثبت ماشین",
    description: "پهپاد یا کمباین برای خدمات",
    href: "/equipment/new",
    requiresAuth: true,
  },
];

export const MOBILE_TAB_BAR_DEFAULTS = {
  fabLabel: "ثبت",
  fabIconSrc: "/icons/192.png",
  fabAriaLabel: "منوی ثبت آگهی، محصول و ماشین",
  hubTitle: "ثبت در اول‌کشاورز",
  hubDescription: "آگهی، محصول یا ماشین خود را ثبت کنید",
  hubQueryKey: "hub",
  maxWidth: "max-w-md",
} as const;
