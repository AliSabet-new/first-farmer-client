"use client";

import Link from "next/link";
import { FileText, History, Megaphone, Package, Settings, Tractor, TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";

const PROMOTION_TARGETS = [
  {
    href: "/admin/classified-listings",
    title: "آگهی‌ها",
    description: "ارتقاء از جزئیات هر آگهی — رایگان برای ادمین",
    icon: FileText,
  },
  {
    href: "/admin/owner-products",
    title: "محصولات",
    description: "ارتقاء از جزئیات هر محصول — رایگان برای ادمین",
    icon: Package,
  },
  // Hidden until business APIs are ready
  // {
  //   href: "/admin/businesses",
  //   title: "تأمین‌کنندگان محصول",
  //   description: "ارتقاء پروفایل تأمین‌کننده",
  //   icon: Store,
  // },
  // {
  //   href: "/admin/drone-businesses",
  //   title: "کسب‌وکار پهپاد",
  //   description: "ارتقاء پروفایل و ماشین‌های پهپاد",
  //   icon: Store,
  // },
  // {
  //   href: "/admin/combine-businesses",
  //   title: "کسب‌وکار کمباین",
  //   description: "ارتقاء پروفایل و ماشین‌های کمباین",
  //   icon: Store,
  // },
  {
    href: "/admin/equipment/drone",
    title: "ماشین‌های پهپاد",
    description: "ارتقاء سراسری از دکمه «ارتقاء» در هر ردیف",
    icon: Tractor,
  },
  {
    href: "/admin/equipment/combine",
    title: "ماشین‌های کمباین",
    description: "ارتقاء سراسری از دکمه «ارتقاء» در هر ردیف",
    icon: Tractor,
  },
] as const;

export const AdminPromotionsPage = () => (
  <section className="space-y-6">
    <AdminPageHeader
      title="ارتقاء و تبلیغ"
      description="اعمال ارتقاء رایگان برای ادمین — بدون کسر از کیف پول کاربر"
    />

    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-7 text-muted-foreground">
      <p className="font-semibold text-foreground">راهنمای سریع</p>
      <ul className="mt-2 list-inside list-disc space-y-1">
        <li>روی هر آگهی/محصول/کسب‌وکار کلیک کنید و بخش «ارتقاء / تبلیغ (رایگان)» را ببینید.</li>
        <li>انواع ارتقاء: ارتقاء، فروش ویژه، تخفیف (جایی که قیمت دارد)، فوری.</li>
        <li>تعرفه پرداخت کاربران بعداً از «تنظیمات تعرفه» قابل ویرایش است.</li>
      </ul>
    </div>

    <div className="grid gap-4 sm:grid-cols-2">
      {PROMOTION_TARGETS.map((item) => {
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} className="block transition-opacity hover:opacity-90">
            <Card className="h-full">
              <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                <div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription className="mt-1">{item.description}</CardDescription>
                </div>
                <Icon className="size-5 shrink-0 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                  <TrendingUp className="size-4" />
                  مدیریت ارتقاء
                </span>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>

    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <History className="size-4" />
          سوابق ارتقاء
        </CardTitle>
        <CardDescription>
          تاریخچه خرید کاربران و اعمال یا حذف ارتقاء توسط ادمین
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href="/admin/promotions/records"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <History className="size-4" />
          مشاهده سوابق
        </Link>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Settings className="size-4" />
          تعرفه ارتقاء (برای کاربران)
        </CardTitle>
        <CardDescription>
          مبالغی که بعداً از کیف پول کاربران کسر می‌شود — فعلاً ادمین رایگان ارتقاء می‌دهد
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href="/admin/platform-settings/promotion-fees"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <Megaphone className="size-4" />
          ویرایش تعرفه‌ها
        </Link>
      </CardContent>
    </Card>
  </section>
);
