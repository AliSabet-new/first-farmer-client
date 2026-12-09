"use client";

import type { ComponentType } from "react";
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
  Shield,
  Ticket,
  Users,
  Video,
  BarChart3,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { adminApi } from "@/features/admin/api/admin.api";
import { cn } from "@/lib/utils";

type DashboardCard = {
  key: string;
  title: string;
  hint: string;
  icon: ComponentType<{ className?: string }>;
  resource?: string;
  /** Sum pending counts across several admin list resources. */
  resources?: string[];
  countParams?: Record<string, string>;
  href: string;
  countless?: boolean;
  /** When set, number means pending review items */
  pending?: boolean;
  /** Extra queue inside a catalog card. The main number stays the default list. */
  noticeParams?: Record<string, string>;
  noticeHref?: string;
  noticeLabel?: string;
};

type DashboardSection = {
  title: string;
  description?: string;
  cards: DashboardCard[];
};

const sections: DashboardSection[] = [
  {
    title: "بازار عمده",
    description: "پیش‌درخواست کشاورز تا قبل از نمایش به تأمین‌کنندگان",
    cards: [
      {
        key: "product-requests",
        title: "پیش‌درخواست محصول",
        hint: "در انتظار تأیید ادمین",
        icon: ClipboardList,
        resource: "product-supply/requests",
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/marketplace-requests",
        pending: true,
      },
      {
        key: "inputs-requests",
        title: "پیش‌درخواست نهاده",
        hint: "در انتظار تأیید ادمین",
        icon: ClipboardList,
        resource: "inputs-supply/requests",
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/inputs-marketplace-requests",
        pending: true,
      },
      {
        key: "equipment-requests",
        title: "پیش‌درخواست تجهیزات",
        hint: "در انتظار تأیید ادمین",
        icon: ClipboardList,
        resource: "equipment-supply/requests",
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/equipment-marketplace-requests",
        pending: true,
      },
    ],
  },
  {
    title: "تأمین‌کنندگان",
    description: "عضویت محصول، نهاده و تجهیزات",
    cards: [
      {
        key: "product-applications",
        title: "عضویت محصول",
        hint: "بررسی درخواست یا ثبت با شماره",
        icon: Building2,
        resource: "business-applications",
        countParams: { kind: "PRODUCT", status: "PENDING" },
        href: "/admin/supplier-applications",
        pending: true,
      },
      {
        key: "inputs-applications",
        title: "عضویت نهاده",
        hint: "بررسی درخواست یا ثبت با شماره",
        icon: Package,
        resource: "business-applications",
        countParams: { kind: "INPUTS", status: "PENDING" },
        href: "/admin/inputs-applications",
        pending: true,
      },
      {
        key: "equipment-applications",
        title: "عضویت تجهیزات",
        hint: "بررسی درخواست یا ثبت با شماره",
        icon: Package,
        resource: "business-applications",
        countParams: { kind: "EQUIPMENT", status: "PENDING" },
        href: "/admin/equipment-applications",
        pending: true,
      },
      {
        key: "supplier-trust",
        title: "اعتبار تأمین‌کننده",
        hint: "در انتظار تأیید ادمین",
        icon: Building2,
        resource: "supplier-trust-verifications",
        countParams: { status: "PENDING" },
        href: "/admin/supplier-trust-verifications",
        pending: true,
      },
      {
        key: "supplier-listings",
        title: "تأیید کاتالوگ",
        hint: "آگهی‌های در انتظار تأیید",
        icon: Package,
        resources: [
          "product-supply/listings",
          "inputs-supply/listings",
          "equipment-supply/listings",
        ],
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/supplier-listings",
        pending: true,
      },
    ],
  },
  {
    title: "خدمات‌دهندگان",
    description: "عضویت، درخواست‌ها و اعتبارسنجی خدمات‌دهندگان کشاورزی",
    cards: [
      {
        key: "service-requests",
        title: "درخواست‌های خدمات",
        hint: "در انتظار تأیید ادمین",
        icon: ClipboardList,
        resource: "service-providers/requests",
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/service-requests",
        pending: true,
      },
      {
        key: "service-applications",
        title: "عضویت خدمات",
        hint: "بررسی درخواست یا ثبت با شماره",
        icon: ClipboardList,
        resource: "service-applications",
        countParams: { status: "PENDING" },
        href: "/admin/service-applications",
        pending: true,
      },
      {
        key: "service-trust",
        title: "اعتبار خدمات‌دهنده",
        hint: "بررسی هویت و مدارک برای نشان تأیید",
        icon: Shield,
        resource: "service-trust-verifications",
        countParams: { status: "PENDING" },
        href: "/admin/service-trust-verifications",
        pending: true,
      },
    ],
  },
  {
    title: "محتوا و کاربران",
    cards: [
      {
        key: "crm",
        title: "گزارش کاربران و ثبت‌ها",
        hint: "کاربران جدید، تعداد آگهی و محصول",
        icon: BarChart3,
        href: "/admin/crm",
        countless: true,
      },
      { key: "users", title: "کاربران", hint: "همه حساب‌ها", icon: Users, resource: "users", href: "/admin/users" },
      {
        key: "classified-listings",
        title: "آگهی‌ها",
        hint: "همه آگهی‌ها",
        icon: FileText,
        resource: "classified-listings",
        href: "/admin/classified-listings",
        noticeParams: { approvalStatus: "PENDING" },
        noticeHref: "/admin/classified-listings?approval=PENDING",
        noticeLabel: "در انتظار تأیید",
      },
      {
        key: "owner-products",
        title: "محصولات",
        hint: "همه محصولات",
        icon: Package,
        resource: "owner-products",
        href: "/admin/owner-products",
        noticeParams: { approvalStatus: "PENDING" },
        noticeHref: "/admin/owner-products?approval=PENDING",
        noticeLabel: "در انتظار تأیید",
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
      {
        key: "reports",
        title: "گزارش‌ها",
        hint: "گزارش‌های باز",
        icon: Flag,
        resource: "reports",
        countParams: { status: "OPEN" },
        href: "/admin/reports?status=OPEN",
        pending: true,
      },
      {
        key: "reviews",
        title: "نظرات",
        hint: "در انتظار تأیید ادمین",
        icon: MessageSquareQuote,
        resource: "reviews",
        countParams: { approvalStatus: "PENDING" },
        href: "/admin/reviews",
        pending: true,
      },
      {
        key: "tickets",
        title: "تیکت‌ها",
        hint: "تیکت‌های باز",
        icon: Ticket,
        resource: "tickets",
        countParams: { status: "OPEN" },
        href: "/admin/tickets?status=OPEN",
        pending: true,
      },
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
  section.cards.filter((card) => (card.resource || card.resources?.length) && !card.countless),
);

export const AdminDashboard = () => {
  const queries = useQueries({
    queries: countableCards.map((card) => ({
      queryKey: ["admin", "dashboard-count", card.key],
      queryFn: async () => {
        const paths = card.resources?.length
          ? card.resources
          : card.resource
            ? [card.resource]
            : [];
        const totals = await Promise.all(
          paths.map(async (resource) => {
            const response = await adminApi.list(resource, {
              page: 0,
              limit: 1,
              ...card.countParams,
            });
            return response.data.pagination.total;
          }),
        );
        const total = totals.reduce((sum, value) => sum + value, 0);
        if (!card.noticeParams || !card.resource) return { total };
        const noticeResponse = await adminApi.list(card.resource, {
          page: 0,
          limit: 1,
          ...card.noticeParams,
        });
        return { total, notice: noticeResponse.data.pagination.total };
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
              const counts = countByKey[card.key];
              const total = counts?.total;
              const notice = counts?.notice;
              const Icon = card.icon;
              const showCount = !card.countless && (card.resource != null || Boolean(card.resources?.length));
              const hasPending = card.pending && typeof total === "number" && total > 0;
              const hasNotice = typeof notice === "number" && notice > 0;

              return (
                <Card
                  key={card.key}
                  className={cn(
                    "h-full border-border/70 transition-colors hover:border-foreground/20 hover:bg-muted/30",
                    hasPending && "border-amber-500/40 bg-amber-500/5",
                  )}
                >
                  <CardContent className="p-4">
                    <Link
                      href={card.href}
                      className="flex items-start gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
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
                    </Link>
                    {hasNotice && card.noticeHref ? (
                      <Link
                        href={card.noticeHref}
                        className="ms-13 mt-2 inline-flex rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-800 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300"
                      >
                        {notice.toLocaleString("fa-IR")} {card.noticeLabel ?? "در انتظار تأیید"}
                      </Link>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
};
