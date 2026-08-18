import type { AppSidebarProps } from "@/components/dashboard/types";

export const adminSidebarConfig: AppSidebarProps = {
  header: {
    title: "پنل مدیریت",
    subtitle: "اول کشاورز",
    icon: "LayoutDashboard",
    href: "/admin",
  },
  linkItems: [{ title: "خانه سایت", url: "/", icon: "Home" }],
  menuGroups: [
    {
      label: "اصلی",
      items: [
        { title: "داشبورد", url: "/admin", icon: "LayoutDashboard" },
        { title: "کاربران", url: "/admin/users", icon: "Users" },
      ],
    },
    {
      label: "بازار عمده",
      items: [
        {
          title: "پیش‌درخواست خرید",
          url: "/admin/marketplace-requests",
          icon: "ShoppingBag",
        },
      ],
    },
    {
      label: "تأمین‌کننده محصول",
      items: [
        {
          title: "عضویت تأمین‌کننده",
          url: "/admin/supplier-applications",
          icon: "FileText",
        },
        { title: "تأمین‌کنندگان", url: "/admin/businesses", icon: "Store" },
        {
          title: "اعتبار تأمین‌کننده",
          url: "/admin/supplier-trust-verifications",
          icon: "Shield",
        },
      ],
    },
    {
      label: "تأمین‌کننده نهاده",
      items: [
        {
          title: "عضویت نهاده",
          url: "/admin/inputs-applications",
          icon: "FileText",
        },
      ],
    },
    {
      label: "پهپاد",
      items: [
        {
          title: "عضویت پهپاد",
          url: "/admin/drone-applications",
          icon: "FileText",
        },
        {
          title: "کسب‌وکارهای پهپاد",
          url: "/admin/drone-businesses",
          icon: "Store",
        },
        {
          title: "ناوگان پهپاد",
          url: "/admin/equipment/drone",
          icon: "Package",
        },
      ],
    },
    {
      label: "کمباین",
      items: [
        {
          title: "عضویت کمباین",
          url: "/admin/combine-applications",
          icon: "FileText",
        },
        {
          title: "کسب‌وکارهای کمباین",
          url: "/admin/combine-businesses",
          icon: "Store",
        },
        {
          title: "ناوگان کمباین",
          url: "/admin/equipment/combine",
          icon: "Package",
        },
      ],
    },
    {
      label: "محتوا",
      items: [
        { title: "آگهی‌ها", url: "/admin/classified-listings", icon: "FileText" },
        { title: "محصولات", url: "/admin/owner-products", icon: "Package" },
        { title: "ویدیوها", url: "/admin/videos", icon: "Video" },
        { title: "مقالات", url: "/admin/articles", icon: "Newspaper" },
        { title: "رویدادها", url: "/admin/events", icon: "Calendar" },
        { title: "برچسب‌ها", url: "/admin/tags", icon: "Hash" },
        { title: "دسته‌بندی‌ها", url: "/admin/categories", icon: "Tag" },
      ],
    },
    {
      label: "پشتیبانی و رشد",
      items: [
        { title: "تبلیغات و ارتقاء", url: "/admin/promotions", icon: "Megaphone" },
        {
          title: "برچسب فروش ویژه",
          url: "/admin/promotion-style-badges",
          icon: "Tag",
        },
        { title: "اعلان‌ها", url: "/admin/notifications", icon: "Bell" },
        { title: "گزارش‌ها", url: "/admin/reports", icon: "Flag" },
        { title: "نظرات", url: "/admin/reviews", icon: "MessageSquareQuote" },
        { title: "تیکت‌ها", url: "/admin/tickets", icon: "Ticket" },
      ],
    },
    {
      label: "تنظیمات",
      items: [
        {
          title: "تنظیمات پلتفرم",
          url: "/admin/platform-settings",
          icon: "Settings",
        },
        {
          title: "پیشنهادهای جستجو",
          url: "/admin/platform-settings/search-suggestions",
          icon: "Search",
        },
        {
          title: "تعرفه تبلیغات",
          url: "/admin/platform-settings/promotion-fees",
          icon: "Megaphone",
        },
        {
          title: "قیمت بازار",
          url: "/admin/market-prices",
          icon: "DollarSign",
        },
      ],
    },
  ],
  menuItems: [],
};
