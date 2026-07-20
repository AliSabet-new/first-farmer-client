"use client";

import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Flag,
  Hash,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  Package,
  Settings,
  Store,
  Ticket,
  Tractor,
  Users,
  Video,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminApi } from "@/features/admin/api/admin.api";

type DashboardCard = {
  key: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  resource?: string;
  href: string;
  countless?: boolean;
};

type DashboardSection = {
  title: string;
  description?: string;
  cards: DashboardCard[];
};

const sections: DashboardSection[] = [
  {
    title: "کاربران و محتوا",
    cards: [
      { key: "users", title: "کاربران", icon: Users, resource: "users", href: "/admin/users" },
      {
        key: "classified-listings",
        title: "آگهی‌ها",
        icon: FileText,
        resource: "classified-listings",
        href: "/admin/classified-listings",
      },
      {
        key: "owner-products",
        title: "محصولات",
        icon: Package,
        resource: "owner-products",
        href: "/admin/owner-products",
      },
      { key: "videos", title: "ویدیوها", icon: Video, resource: "videos", href: "/admin/videos" },
      { key: "articles", title: "مقالات", icon: Newspaper, resource: "articles", href: "/admin/articles" },
      { key: "tags", title: "برچسب‌ها", icon: Hash, resource: "tags", href: "/admin/tags" },
      { key: "events", title: "رویدادها", icon: Calendar, resource: "events", href: "/admin/events" },
    ],
  },
  {
    title: "خدمات و تأمین",
    description: "تأمین‌کننده، پهپاد، کمباین",
    cards: [
      {
        key: "supplier-applications",
        title: "درخواست‌های خدمات",
        icon: Building2,
        resource: "supplier-applications",
        href: "/admin/supplier-applications",
      },
      {
        key: "businesses",
        title: "کسب‌وکارهای خدماتی",
        icon: Store,
        resource: "businesses",
        href: "/admin/businesses",
      },
      {
        key: "equipment",
        title: "ماشین‌آلات",
        icon: Tractor,
        resource: "equipment",
        href: "/admin/equipment",
      },
    ],
  },
  {
    title: "ارتقاء و پشتیبانی",
    cards: [
      {
        key: "promotions",
        title: "ارتقاء و تبلیغ",
        icon: Megaphone,
        href: "/admin/promotions",
        countless: true,
      },
      { key: "notifications", title: "اعلان‌ها", icon: Bell, resource: "notifications", href: "/admin/notifications" },
      { key: "reports", title: "گزارش‌ها", icon: Flag, resource: "reports", href: "/admin/reports" },
      {
        key: "reviews",
        title: "نظرات",
        icon: MessageSquareQuote,
        resource: "reviews",
        href: "/admin/reviews",
      },
      { key: "tickets", title: "تیکت‌ها", icon: Ticket, resource: "tickets", href: "/admin/tickets" },
    ],
  },
  {
    title: "تنظیمات",
    cards: [
      {
        key: "platform-settings",
        title: "تنظیمات پلتفرم",
        icon: Settings,
        href: "/admin/platform-settings",
        countless: true,
      },
      {
        key: "market-prices",
        title: "قیمت‌های میدان",
        icon: DollarSign,
        href: "/admin/market-prices",
        countless: true,
      },
      {
        key: "promotion-fees",
        title: "تعرفه ارتقاء",
        icon: Megaphone,
        href: "/admin/platform-settings/promotion-fees",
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
      queryKey: ["admin", "dashboard-count", card.resource],
      queryFn: async () => {
        const response = await adminApi.list(card.resource!, { page: 0, limit: 1 });
        return response.data.pagination.total;
      },
    })),
  });

  const countByResource = Object.fromEntries(
    countableCards.map((card, index) => [card.resource, queries[index]?.data]),
  );

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">داشبورد مدیریت</h1>
        <p className="text-sm text-muted-foreground">
          آگهی، محصول، تأمین‌کننده، پهپاد/کمباین، ارتقاء رایگان و پشتیبانی
        </p>
      </div>

      {sections.map((section) => (
        <div key={section.title} className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
            {section.description ? (
              <p className="text-xs text-muted-foreground">{section.description}</p>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {section.cards.map((card) => {
              const total = card.resource ? countByResource[card.resource] : null;
              const Icon = card.icon;
              return (
                <Link key={card.key} href={card.href} className="block transition-opacity hover:opacity-90">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                      <Icon className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">
                        {card.countless || card.resource == null
                          ? "→"
                          : typeof total === "number"
                            ? total.toLocaleString("fa-IR")
                            : "—"}
                      </p>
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
