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
        { title: "گزارش کاربران و ثبت‌ها", url: "/admin/crm", icon: "BarChart3" },
        { title: "کاربران", url: "/admin/users", icon: "Users" },
        { title: "شماره‌های ممنوع", url: "/admin/blocked-phones", icon: "Ban" },
      ],
    },
    {
      label: "بازار عمده",
      items: [
        {
          title: "پیش‌درخواست محصول",
          url: "/admin/marketplace-requests",
          icon: "ShoppingBag",
        },
        {
          title: "پیش‌درخواست نهاده",
          url: "/admin/inputs-marketplace-requests",
          icon: "ShoppingBag",
        },
        {
          title: "پیش‌درخواست تجهیزات",
          url: "/admin/equipment-marketplace-requests",
          icon: "ShoppingBag",
        },
      ],
    },
    {
      label: "تأمین‌کنندگان",
      items: [
        {
          title: "پروفایل تأمین‌کنندگان",
          url: "/admin/businesses",
          icon: "Store",
        },
        {
          title: "تأیید کاتالوگ",
          url: "/admin/supplier-listings",
          icon: "Package",
        },
        {
          title: "درخواست عضویت محصول",
          url: "/admin/supplier-applications",
          icon: "FileText",
        },
        {
          title: "درخواست عضویت نهاده",
          url: "/admin/inputs-applications",
          icon: "FileText",
        },
        {
          title: "درخواست عضویت تجهیزات",
          url: "/admin/equipment-applications",
          icon: "FileText",
        },
        {
          title: "اعتبار قدیمی تأمین‌کننده",
          url: "/admin/supplier-trust-verifications",
          icon: "Shield",
        },
      ],
    },
    {
      label: "خدمات‌دهندگان",
      items: [
        {
          title: "پروفایل خدمات‌دهندگان",
          url: "/admin/service-profiles",
          icon: "Wrench",
        },
        {
          title: "درخواست‌های خدمات",
          url: "/admin/service-requests",
          icon: "ClipboardList",
        },
        {
          title: "درخواست عضویت خدمات",
          url: "/admin/service-applications",
          icon: "FileText",
        },
        {
          title: "اعتبار قدیمی خدمات‌دهنده",
          url: "/admin/service-trust-verifications",
          icon: "Shield",
        },
      ],
    },
    {
      label: "محتوا",
      items: [
        { title: "آگهی‌ها", url: "/admin/classified-listings", icon: "FileText" },
        { title: "محصولات", url: "/admin/owner-products", icon: "Package" },
        { title: "ارسال پیامک", url: "/admin/sms-broadcast", icon: "MessageSquareQuote" },
        { title: "اعلان مرورگر", url: "/admin/web-push", icon: "Bell" },
        { title: "ویدیوها", url: "/admin/videos", icon: "Video" },
        { title: "مقالات", url: "/admin/articles", icon: "Newspaper" },
        { title: "گروه‌های پادکست", url: "/admin/podcast-groups", icon: "Headphones" },
        { title: "رویدادها", url: "/admin/events", icon: "Calendar" },
        { title: "برچسب‌ها", url: "/admin/tags", icon: "Hash" },
        { title: "دسته‌بندی‌ها", url: "/admin/categories", icon: "Tag" },
      ],
    },
    {
      label: "پشتیبانی و رشد",
      items: [
        { title: "تبلیغات و ارتقاء", url: "/admin/promotions", icon: "Megaphone" },
        { title: "سوابق ارتقاء", url: "/admin/promotions/records", icon: "History" },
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
      label: "مالی و حسابداری",
      items: [
        { title: "داشبورد مالی", url: "/admin/billing", icon: "Wallet" },
        { title: "پرداخت‌های درگاه", url: "/admin/billing/payments", icon: "Receipt" },
        { title: "دفتر کل کیف پول", url: "/admin/billing/transactions", icon: "Wallet" },
        { title: "وجوه بلوکه", url: "/admin/billing/holds", icon: "Lock" },
        { title: "صورتحساب‌ها", url: "/admin/billing/invoices", icon: "Receipt" },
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
