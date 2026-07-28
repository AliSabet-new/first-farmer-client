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
  | "Calendar"
  | "Tag"
  | "Hash"
  | "DollarSign"
  | "Megaphone"
  | "MessageSquareQuote"
  | "Shield"
  | "Search";

export interface MenuItem {
  title: string;
  url: string;
  icon: IconName;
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
  menuItems: MenuItem[];
  header: SidebarHeaderConfig;
  settingsItems?: SidebarSettingsItem[];
  showUser?: boolean;
}
