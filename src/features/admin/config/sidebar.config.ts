import type { AppSidebarProps, IconName, MenuItem } from "@/components/dashboard/types";
import type { AdminPermission } from "@/features/admin/config/admin-permissions";
import { userHasPermission } from "@/features/admin/config/admin-permissions";

type AdminMenuItem = MenuItem & { permission?: AdminPermission; anyPermissions?: AdminPermission[] };

const item = (
  title: string,
  url: string,
  icon: IconName,
  permission?: AdminPermission,
): AdminMenuItem => ({ title, url, icon, permission });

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
        item("داشبورد", "/admin", "LayoutDashboard", "dashboard"),
        item("گزارش کاربران و ثبت‌ها", "/admin/crm", "BarChart3", "crm"),
        item("تأمین‌کننده بالقوه", "/admin/user-reports", "BarChart3", "crm"),
        item("کاربران", "/admin/users", "Users", "users"),
        item("شماره‌های ممنوع", "/admin/blocked-phones", "Ban", "blocked-phones"),
      ],
    },
    {
      label: "بازار عمده",
      items: [
        item("پیش‌درخواست محصول", "/admin/marketplace-requests", "ShoppingBag", "product-supply"),
        item("پیش‌درخواست نهاده", "/admin/inputs-marketplace-requests", "ShoppingBag", "inputs-supply"),
        item(
          "پیش‌درخواست تجهیزات",
          "/admin/equipment-marketplace-requests",
          "ShoppingBag",
          "equipment-supply",
        ),
      ],
    },
    {
      label: "تأمین‌کنندگان",
      items: [
        item("پروفایل تأمین‌کنندگان", "/admin/businesses", "Store", "businesses"),
        item("تأیید کاتالوگ", "/admin/supplier-listings", "Package", "product-supply"),
        item("درخواست عضویت محصول", "/admin/supplier-applications", "FileText", "business-applications"),
        item("درخواست عضویت نهاده", "/admin/inputs-applications", "FileText", "business-applications"),
        item(
          "درخواست عضویت تجهیزات",
          "/admin/equipment-applications",
          "FileText",
          "business-applications",
        ),
        item(
          "اعتبار قدیمی تأمین‌کننده",
          "/admin/supplier-trust-verifications",
          "Shield",
          "supplier-trust-verifications",
        ),
      ],
    },
    {
      label: "خدمات‌دهندگان",
      items: [
        item("پروفایل خدمات‌دهندگان", "/admin/service-profiles", "Wrench", "service-profiles"),
        item("درخواست‌های خدمات", "/admin/service-requests", "ClipboardList", "service-providers"),
        item("درخواست عضویت خدمات", "/admin/service-applications", "FileText", "service-applications"),
        item(
          "اعتبار قدیمی خدمات‌دهنده",
          "/admin/service-trust-verifications",
          "Shield",
          "service-trust-verifications",
        ),
      ],
    },
    {
      label: "محتوا",
      items: [
        item("آگهی‌ها", "/admin/classified-listings", "FileText", "classified-listings"),
        item("محصولات", "/admin/owner-products", "Package", "owner-products"),
        {
          title: "شماره‌های تماس",
          url: "/admin/category-exports",
          icon: "FileText",
          anyPermissions: ["classified-listings", "owner-products"],
        } as AdminMenuItem,
        item("ارسال پیامک", "/admin/sms-broadcast", "MessageSquareQuote", "sms-broadcast"),
        item("اعلان مرورگر", "/admin/web-push", "Bell", "web-push"),
        item("ویدیوها", "/admin/videos", "Video", "videos"),
        item("مقالات", "/admin/articles", "Newspaper", "articles"),
        item("گروه‌های پادکست", "/admin/podcast-groups", "Headphones", "podcast-groups"),
        item("رویدادها", "/admin/events", "Calendar", "events"),
        item("برچسب‌ها", "/admin/tags", "Hash", "tags"),
        item("دسته‌بندی‌ها", "/admin/categories", "Tag", "categories"),
      ],
    },
    {
      label: "پشتیبانی و رشد",
      items: [
        item("تبلیغات و ارتقاء", "/admin/promotions", "Megaphone", "promotions"),
        item("سوابق ارتقاء", "/admin/promotions/records", "History", "promotions"),
        item("برچسب فروش ویژه", "/admin/promotion-style-badges", "Tag", "promotion-style-badges"),
        item("اعلان‌ها", "/admin/notifications", "Bell", "notifications"),
        item("گزارش‌ها", "/admin/reports", "Flag", "reports"),
        item("نظرات", "/admin/reviews", "MessageSquareQuote", "reviews"),
        item("تیکت‌ها", "/admin/tickets", "Ticket", "tickets"),
      ],
    },
    {
      label: "مالی و حسابداری",
      items: [
        item("داشبورد مالی", "/admin/billing", "Wallet", "billing"),
        item("پرداخت‌های درگاه", "/admin/billing/payments", "Receipt", "billing"),
        item("دفتر کل کیف پول", "/admin/billing/transactions", "Wallet", "billing"),
        item("وجوه بلوکه", "/admin/billing/holds", "Lock", "billing"),
        item("صورتحساب‌ها", "/admin/billing/invoices", "Receipt", "billing"),
      ],
    },
    {
      label: "تنظیمات",
      items: [
        item("تنظیمات پلتفرم", "/admin/platform-settings", "Settings", "platform-settings"),
        item(
          "پیشنهادهای جستجو",
          "/admin/platform-settings/search-suggestions",
          "Search",
          "platform-settings",
        ),
        item(
          "تعرفه تبلیغات",
          "/admin/platform-settings/promotion-fees",
          "Megaphone",
          "platform-settings",
        ),
        item("قیمت بازار", "/admin/market-prices", "DollarSign", "market-prices"),
      ],
    },
  ],
  menuItems: [],
};

export const filterAdminSidebarForRole = (
  config: AppSidebarProps,
  role?: string | null,
  grantSlugs?: readonly string[] | null,
): AppSidebarProps => {
  const groups = (config.menuGroups ?? [])
    .map((group) => ({
      ...group,
      items: group.items.filter((entry) => {
        const menuItem = entry as AdminMenuItem;
        if (menuItem.anyPermissions?.length) {
          return menuItem.anyPermissions.some((permission) => userHasPermission(role, grantSlugs, permission));
        }
        const permission = menuItem.permission;
        if (!permission) return true;
        return userHasPermission(role, grantSlugs, permission);
      }),
    }))
    .filter((group) => group.items.length > 0);

  return { ...config, menuGroups: groups };
};
