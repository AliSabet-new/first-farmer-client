"use client";

import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  Calendar,
  ClipboardList,
  DollarSign,
  FileText,
  Flag,
  Hash,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  Package,
  Search,
  Settings,
  Store,
  Ticket,
  Tractor,
  Users,
  Video,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { adminApi } from "@/features/admin/api/admin.api";
import { cn } from "@/lib/utils";

type DashboardCard = {
  key: string;
  title: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  resource?: string;
  countParams?: Record<string, string>;
  href: string;
  countless?: boolean;
  /** When set, number means pending review items */
  pending?: boolean;
};

type DashboardSection = {
  title: string;
  description?: string;
  cards: DashboardCard[];
};

const sections: DashboardSection[] = [
  {
    title: "بازار عمده",
    description: "پیش‌درخواست خرید کشاورز تا قبل از نمایش به تأمین‌کنندگان",
    cards: [
      {
        key: "marketplace-requests",
        title: "پیش‌درخواست خرید",
        hint: "در انتظار تأیید ادمین",
        icon: ClipboardList,
        resource: "marketplace/requests",
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/marketplace-requests",
        pending: true,
      },
    ],
  },
  {
    title: "تأمین‌کننده محصول",
    description: "عضویت، کسب‌وکار و اعتبارسنجی تأمین عمده",
    cards: [
      {
        key: "supplier-applications",
        title: "عضویت تأمین‌کننده",
        hint: "درخواست‌های عضویت جدید",
        icon: Building2,
        resource: "supplier-applications",
        countParams: { applicationCategory: "SUPPLIER" },
        href: "/admin/supplier-applications",
        pending: true,
      },
      {
        key: "businesses",
        title: "تأمین‌کنندگان",
        hint: "کسب‌وکارهای فعال",
        icon: Store,
        resource: "businesses",
        countParams: { applicationCategory: "SUPPLIER" },
        href: "/admin/businesses",
      },
      {
        key: "supplier-trust",
        title: "اعتبار تأمین‌کننده",
        hint: "بررسی مدارک اعتبار",
        icon: Building2,
        href: "/admin/supplier-trust-verifications",
        countless: true,
      },
    ],
  },
  {
    title: "پهپاد",
    description: "عضویت، کسب‌وکار و ناوگان پهپاد",
    cards: [
      {
        key: "drone-applications",
        title: "عضویت پهپاد",
        hint: "درخواست‌های عضویت",
        icon: Building2,
        resource: "supplier-applications",
        countParams: { applicationCategory: "DRONE" },
        href: "/admin/drone-applications",
        pending: true,
      },
      {
        key: "drone-businesses",
        title: "کسب‌وکارهای پهپاد",
        hint: "پروفایل‌های تأییدشده",
        icon: Store,
        resource: "businesses",
        countParams: { applicationCategory: "DRONE" },
        href: "/admin/drone-businesses",
      },
      {
        key: "equipment-drone",
        title: "ناوگان پهپاد",
        hint: "ماشین‌ها و تجهیزات",
        icon: Tractor,
        resource: "equipment",
        countParams: { equipmentKind: "DRONE" },
        href: "/admin/equipment/drone",
      },
    ],
  },
  {
    title: "کمباین",
    description: "عضویت، کسب‌وکار و ناوگان کمباین",
    cards: [
      {
        key: "combine-applications",
        title: "عضویت کمباین",
        hint: "درخواست‌های عضویت",
        icon: Building2,
        resource: "supplier-applications",
        countParams: { applicationCategory: "COMBINE" },
        href: "/admin/combine-applications",
        pending: true,
      },
      {
        key: "combine-businesses",
        title: "کسب‌وکارهای کمباین",
        hint: "پروفایل‌های تأییدشده",
        icon: Store,
        resource: "businesses",
        countParams: { applicationCategory: "COMBINE" },
        href: "/admin/combine-businesses",
      },
      {
        key: "equipment-combine",
        title: "ناوگان کمباین",
        hint: "ماشین‌ها و تجهیزات",
        icon: Tractor,
        resource: "equipment",
        countParams: { equipmentKind: "COMBINE" },
        href: "/admin/equipment/combine",
      },
    ],
  },
  {
    title: "محتوا و کاربران",
    cards: [
      { key: "users", title: "کاربران", hint: "همه حساب‌ها", icon: Users, resource: "users", href: "/admin/users" },
      {
        key: "classified-listings",
        title: "آگهی‌ها",
        hint: "آگهی‌های طبقه‌بندی‌شده",
        icon: FileText,
        resource: "classified-listings",
        href: "/admin/classified-listings",
      },
      {
        key: "owner-products",
        title: "محصولات",
        hint: "ثبت محصول مالکان",
        icon: Package,
        resource: "owner-products",
        href: "/admin/owner-products",
      },
      { key: "videos", title: "ویدیوها", hint: "محتوای ویدیویی", icon: Video, resource: "videos", href: "/admin/videos" },
      {
        key: "articles",
        title: "مقالات",
        hint: "محتوای متنی",
        icon: Newspaper,
        resource: "articles",
        href: "/admin/articles",
      },
      { key: "events", title: "رویدادها", hint: "تقویم رویدادها", icon: Calendar, resource: "events", href: "/admin/events" },
      { key: "tags", title: "برچسب‌ها", hint: "برچسب محتوا", icon: Hash, resource: "tags", href: "/admin/tags" },
    ],
  },
  {
    title: "پشتیبانی و رشد",
    cards: [
      {
        key: "promotions",
        title: "تبلیغات و ارتقاء",
        hint: "کمپین و جایگاه ویژه",
        icon: Megaphone,
        href: "/admin/promotions",
        countless: true,
      },
      {
        key: "promotion-style-badges",
        title: "برچسب فروش ویژه",
        hint: "برچسب‌های انتخابی کاربر",
        icon: Megaphone,
        href: "/admin/promotion-style-badges",
        countless: true,
      },
      {
        key: "notifications",
        title: "اعلان‌ها",
        hint: "پیام‌های سیستمی",
        icon: Bell,
        resource: "notifications",
        href: "/admin/notifications",
      },
      { key: "reports", title: "گزارش‌ها", hint: "گزارش تخلف کاربران", icon: Flag, resource: "reports", href: "/admin/reports" },
      {
        key: "reviews",
        title: "نظرات",
        hint: "بررسی نظرات",
        icon: MessageSquareQuote,
        resource: "reviews",
        href: "/admin/reviews",
      },
      { key: "tickets", title: "تیکت‌ها", hint: "پشتیبانی کاربران", icon: Ticket, resource: "tickets", href: "/admin/tickets" },
    ],
  },
  {
    title: "تنظیمات",
    cards: [
      {
        key: "platform-settings",
        title: "تنظیمات پلتفرم",
        hint: "پیکربندی کلی",
        icon: Settings,
        href: "/admin/platform-settings",
        countless: true,
      },
      {
        key: "search-suggestions",
        title: "پیشنهادهای جستجو",
        hint: "عبارت‌های پیشنهادی",
        icon: Search,
        href: "/admin/platform-settings/search-suggestions",
        countless: true,
      },
      {
        key: "promotion-fees",
        title: "تعرفه تبلیغات",
        hint: "هزینه ارتقاء",
        icon: Megaphone,
        href: "/admin/platform-settings/promotion-fees",
        countless: true,
      },
      {
        key: "market-prices",
        title: "قیمت بازار",
        hint: "نرخ‌های میدان",
        icon: DollarSign,
        href: "/admin/market-prices",
        countless: true,
      },
    ],
  },
];

const countableCards = sections.flatMap((section) =>
  section.cards.filter((card) => card.resource && !card.countless),
);

export const AdminDashboard = () => {
  const queries = useQueries({
    queries: countableCards.map((card) => ({
      queryKey: ["admin", "dashboard-count", card.key],
      queryFn: async () => {
        const response = await adminApi.list(card.resource!, {
          page: 0,
          limit: 1,
          ...card.countParams,
        });
        return response.data.pagination.total;
      },
    })),
  });

  const countByKey = Object.fromEntries(
    countableCards.map((card, index) => [card.key, queries[index]?.data]),
  );

  return (
    <section className="space-y-10" dir="rtl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">داشبورد مدیریت</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          بررسی صف‌های تأیید، کسب‌وکارها، محتوا و تنظیمات
        </p>
      </div>

      {sections.map((section) => (
        <div key={section.title} className="space-y-3">
          <div className="border-b border-border/60 pb-2">
            <h2 className="text-sm font-semibold">{section.title}</h2>
            {section.description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{section.description}</p>
            ) : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {section.cards.map((card) => {
              const total = countByKey[card.key];
              const Icon = card.icon;
              const showCount = !card.countless && card.resource != null;
              const hasPending = card.pending && typeof total === "number" && total > 0;

              return (
                <Link
                  key={card.key}
                  href={card.href}
                  className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card
                    className={cn(
                      "h-full border-border/70 transition-colors group-hover:border-foreground/20 group-hover:bg-muted/30",
                      hasPending && "border-amber-500/40 bg-amber-500/5",
                    )}
                  >
                    <CardContent className="flex items-start gap-3 p-4">
                      <div
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",
                          hasPending && "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                        )}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium leading-snug">{card.title}</p>
                          <p
                            className={cn(
                              "text-lg font-semibold tabular-nums leading-none",
                              hasPending && "text-amber-700 dark:text-amber-400",
                            )}
                          >
                            {showCount
                              ? typeof total === "number"
                                ? total.toLocaleString("fa-IR")
                                : "—"
                              : "→"}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
};
