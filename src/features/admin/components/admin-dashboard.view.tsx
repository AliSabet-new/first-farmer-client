"use client";

import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { Bell, Calendar, FileText, Flag, Hash, MessageSquareQuote, Newspaper, Package, Settings, Ticket, Users, Video } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminApi } from "@/features/admin/api/admin.api";

type DashboardCard = {
  key: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  resource: string;
  href: string;
};

const cards: DashboardCard[] = [
  { key: "users", title: "کاربران", icon: Users, resource: "users", href: "/admin/users" },
  { key: "classified-listings", title: "آگهی‌ها", icon: FileText, resource: "classified-listings", href: "/admin/classified-listings" },
  { key: "owner-products", title: "محصولات", icon: Package, resource: "owner-products", href: "/admin/owner-products" },
  { key: "videos", title: "ویدیوها", icon: Video, resource: "videos", href: "/admin/videos" },
  { key: "articles", title: "مقالات", icon: Newspaper, resource: "articles", href: "/admin/articles" },
  { key: "tags", title: "برچسب‌ها", icon: Hash, resource: "tags", href: "/admin/tags" },
  { key: "events", title: "رویدادها", icon: Calendar, resource: "events", href: "/admin/events" },
  { key: "notifications", title: "اعلان‌ها", icon: Bell, resource: "notifications", href: "/admin/notifications" },
  { key: "reports", title: "گزارش‌ها", icon: Flag, resource: "reports", href: "/admin/reports" },
  { key: "reviews", title: "نظرات", icon: MessageSquareQuote, resource: "reviews", href: "/admin/reviews" },
  { key: "tickets", title: "تیکت‌ها", icon: Ticket, resource: "tickets", href: "/admin/tickets" },
  { key: "platform-settings", title: "تنظیمات", icon: Settings, resource: "platform-settings", href: "/admin/platform-settings" },
];

export const AdminDashboard = () => {
  const queries = useQueries({
    queries: cards
      .filter((card) => card.resource !== "platform-settings")
      .map((card) => ({
        queryKey: ["admin", "dashboard-count", card.resource],
        queryFn: async () => {
          const response = await adminApi.list(card.resource, { page: 0, limit: 1 });
          return response.data.pagination.total;
        },
      })),
  });

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">داشبورد مدیریت</h1>
        <p className="text-sm text-muted-foreground">کنترل کامل آگهی‌ها، محصولات، ویدیوها، محتوا و پشتیبانی</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, index) => {
          const countIndex = cards.filter((c) => c.resource !== "platform-settings").findIndex((c) => c.key === card.key);
          const total = card.resource === "platform-settings" ? null : queries[countIndex]?.data;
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
                    {card.resource === "platform-settings" ? "—" : typeof total === "number" ? total.toLocaleString("fa-IR") : "—"}
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
