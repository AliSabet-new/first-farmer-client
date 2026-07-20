import type { AppSidebarProps } from "@/components/dashboard/types";

/** Points at the real business hub — legacy `/vendor/*` routes do not exist. */
export const vendorSidebarConfig: AppSidebarProps = {
  header: {
    title: "پنل کسب‌وکار",
    subtitle: "مدیریت خدمات و محصولات",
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
      title: "درخواست‌های خرید",
      url: "/profile/requests",
      icon: "Package",
    },
    {
      title: "سفارش‌های تأمین",
      url: "/profile/orders",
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
