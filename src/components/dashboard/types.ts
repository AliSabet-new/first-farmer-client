export type IconName =
  | "Home"
  | "LayoutDashboard"
  | "Users"
  | "Package"
  | "Settings"
  | "Store"
  | "BarChart3"
  | "ShoppingBag"
  | "FileText"
  | "ShoppingCart"
  | "Bell"
  | "Video"
  | "Flag"
  | "Ticket"
  | "Newspaper"
  | "Headphones"
  | "Calendar"
  | "Tag"
  | "Hash"
  | "DollarSign"
  | "Megaphone"
  | "History"
  | "MessageSquareQuote"
  | "Shield"
  | "Search"
  | "Wrench"
  | "ClipboardList"
  | "Wallet"
  | "Receipt"
  | "Lock"
  | "Ban";

export interface MenuItem {
  title: string;
  url: string;
  icon: IconName;
  /** Admin permission key — omit for always-visible items (e.g. home). */
  permission?: string;
}

export interface MenuGroup {
  label: string;
  items: MenuItem[];
}

export interface SidebarHeaderConfig {
  title: string;
  subtitle: string;
  icon: IconName;
  href?: string;
}

export interface SidebarSettingsItem {
  title: string;
  url: string;
  icon: IconName;
}

export interface SidebarLinkItem {
  title: string;
  url: string;
  icon: IconName;
}

export interface AppSidebarProps {
  linkItems?: SidebarLinkItem[];
  /** Flat menu (legacy). Prefer menuGroups for sectioned sidebars. */
  menuItems?: MenuItem[];
  menuGroups?: MenuGroup[];
  header: SidebarHeaderConfig;
  settingsItems?: SidebarSettingsItem[];
  showUser?: boolean;
}
