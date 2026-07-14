import type { AppSidebarProps } from "@/components/dashboard/types";

export const adminSidebarConfig: AppSidebarProps = {
  header: {
    title: "پنل مدیریت",
    subtitle: " ",
    icon: "LayoutDashboard",
    href: "/admin",
  },
  linkItems: [{ title: "خانه", url: "/", icon: "Home" }],
  menuItems: [
    { title: "داشبورد", url: "/admin", icon: "LayoutDashboard" },
    { title: "کاربران", url: "/admin/users", icon: "Users" },
    { title: "آگهی‌ها", url: "/admin/classified-listings", icon: "FileText" },
    { title: "محصولات", url: "/admin/owner-products", icon: "Package" },
    {
      title: "درخواست‌های تأمین‌کننده",
      url: "/admin/supplier-applications",
      icon: "FileText",
    },
    { title: "کسب‌وکارها", url: "/admin/businesses", icon: "Store" },
    { title: "ویدیوها", url: "/admin/videos", icon: "Video" },
    { title: "مقالات", url: "/admin/articles", icon: "Newspaper" },
    { title: "برچسب‌ها", url: "/admin/tags", icon: "Hash" },
    { title: "رویدادها", url: "/admin/events", icon: "Calendar" },
    { title: "دسته‌بندی‌ها", url: "/admin/categories", icon: "Tag" },
    { title: "اعلان‌ها", url: "/admin/notifications", icon: "Bell" },
    { title: "گزارش‌ها", url: "/admin/reports", icon: "Flag" },
    { title: "نظرات", url: "/admin/reviews", icon: "MessageSquareQuote" },
    { title: "تیکت‌ها", url: "/admin/tickets", icon: "Ticket" },
    {
      title: "تنظیمات پلتفرم",
      url: "/admin/platform-settings",
      icon: "Settings",
    },
    {
      title: "قیمت‌های میدان",
      url: "/admin/market-prices",
      icon: "DollarSign",
    },
  ],
};
