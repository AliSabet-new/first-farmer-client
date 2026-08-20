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
    // Hidden until business APIs are ready
    // {
    //   title: "کسب‌وکارهای من",
    //   url: "/profile/business",
    //   icon: "BarChart3",
    // },
    {
      title: "سفارش‌های دریافتی",
      url: "/profile/orders?role=supplier",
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
