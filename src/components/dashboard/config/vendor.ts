import type { AppSidebarProps } from "@/components/dashboard/types";

/** Points at owner hubs — legacy `/vendor/*` routes do not exist. */
export const vendorSidebarConfig: AppSidebarProps = {
  header: {
    title: "پنل فروشنده",
    subtitle: "کسب‌وکار و خدمات کشاورزی",
    icon: "Store",
    href: "/profile/business",
  },
  linkItems: [],
  menuItems: [
    {
      title: "کسب‌وکارهای من",
      url: "/profile/business",
      icon: "BarChart3",
    },
    {
      title: "خدمات من",
      url: "/profile/service",
      icon: "Wrench",
    },
    {
      title: "سفارش‌های دریافتی",
      url: "/profile/business",
      icon: "ShoppingBag",
    },
    {
      title: "درخواست‌های ماشین",
      url: "/equipment/requests",
      icon: "FileText",
    },
    {
      title: "سفارش‌های ماشین",
      url: "/equipment/orders",
      icon: "ShoppingBag",
    },
  ],
  settingsItems: [
    {
      title: "تنظیمات پروفایل",
      url: "/profile/settings",
      icon: "Settings",
    },
  ],
  showUser: true,
};
