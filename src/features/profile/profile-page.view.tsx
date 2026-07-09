"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Bell,
  Bookmark,
  ChevronLeft,
  Headphones,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Wallet,
} from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLogout } from "@/features/auth/api/logout";
import { useProfile, useProfileBadges } from "@/features/profile/api/use-profile.api";
import {
  formatProfilePhone,
  isAdminRole,
  profileDisplayName,
  profileInitials,
  resolveStorageUrl,
} from "@/features/profile/profile.utils";
import { useMyTickets } from "@/features/tickets/api/use-my-tickets.api";
import { cn } from "@/lib/utils";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "ظهر بخیر";
  if (hour < 21) return "عصر بخیر";
  return "شب بخیر";
}

type MenuItemProps = {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: number;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
  highlight?: boolean;
};

const MenuItem = ({
  icon,
  title,
  subtitle,
  badge,
  href,
  onClick,
  danger = false,
  highlight = false,
}: MenuItemProps) => {
  const content = (
    <>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl",
          danger && "bg-red-50 text-red-500",
          highlight && "bg-primary/10 text-primary",
          !danger && !highlight && "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1 text-right">
        <span
          className={cn(
            "block text-sm font-semibold",
            danger ? "text-red-600" : highlight ? "text-primary" : "text-foreground",
          )}
        >
          {title}
        </span>
        {subtitle ? <span className="mt-0.5 block text-xs text-muted-foreground">{subtitle}</span> : null}
      </div>
      {badge && badge > 0 ? (
        <span className="min-w-[20px] rounded-full bg-red-500 px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground/50" />
    </>
  );

  const className = "flex w-full items-center gap-3 px-4 py-3.5 hover:bg-muted/40 active:bg-muted/60";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
};

const MenuSection = ({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) => (
  <section className="space-y-2">
    {title ? <h3 className="px-1 text-xs font-medium text-muted-foreground">{title}</h3> : null}
    <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
      {children}
    </div>
  </section>
);

const StatCard = ({
  label,
  value,
  href,
  tone = "default",
}: {
  label: string;
  value: number;
  href: string;
  tone?: "default" | "primary" | "secondary";
}) => (
  <Link
    href={href}
    className={cn(
      "flex min-w-0 flex-1 flex-col items-center rounded-xl border px-2 py-3 text-center",
      tone === "primary" && "border-primary/15 bg-primary/5",
      tone === "secondary" && "border-secondary/20 bg-secondary/5",
      tone === "default" && "border-border bg-card",
    )}
  >
    <span className="text-lg font-bold text-foreground">{value.toLocaleString("fa-IR")}</span>
    <span className="mt-1 text-[11px] text-muted-foreground">{label}</span>
  </Link>
);

const ProfileSkeleton = () => (
  <div className="space-y-4 px-4 py-4">
    <Skeleton className="h-28 w-full rounded-2xl" />
    <div className="grid grid-cols-3 gap-2">
      <Skeleton className="h-14 rounded-xl" />
      <Skeleton className="h-14 rounded-xl" />
      <Skeleton className="h-14 rounded-xl" />
    </div>
    <Skeleton className="h-48 rounded-2xl" />
  </div>
);

export const ProfilePageView = () => {
  const router = useRouter();
  const { data: profile, isLoading } = useProfile();
  const { data: badges } = useProfileBadges();
  const { waitingCount } = useMyTickets();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  if (isLoading && !profile) {
    return (
      <div className="mx-auto min-h-dvh max-w-md bg-muted/30" dir="rtl">
        <ProfileSkeleton />
        <MobileTabBarWithSuspense />
      </div>
    );
  }

  const avatarUrl = resolveStorageUrl(profile?.avatar);
  const displayName = profileDisplayName(profile);
  const walletBalance = Number(profile?.wallet.balance ?? 0);
  const isBusy = profile?.responseStatus === "BUSY";

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-muted/30 pb-28" dir="rtl">
      <header className="border-b border-border bg-primary px-4 py-4 text-primary-foreground">
        <p className="mb-3 text-xs text-primary-foreground/80">{getGreeting()}</p>

        <div className="flex items-start gap-3">
          <Avatar className="size-16 shrink-0 ring-2 ring-white/30">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
            <AvatarFallback className="bg-white/15 text-lg font-bold">
              {profileInitials(profile)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-lg font-bold">{displayName}</h1>
              {profile?.isVerified ? (
                <BadgeCheck className="size-4 shrink-0 text-secondary" aria-label="تأیید شده" />
              ) : null}
            </div>
            <p
              dir="ltr"
              className="mt-1 text-right font-mono text-xs text-primary-foreground/75"
            >
              {formatProfilePhone(profile?.phone)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium">
                {isBusy ? "مشغول" : "در دسترس"}
              </span>
              {profile?.smsNotificationsEnabled === false ? (
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium">
                  پیامک خاموش
                </span>
              ) : null}
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="size-9 shrink-0 rounded-lg bg-white/15 text-white hover:bg-white/25"
            asChild
          >
            <Link href="/profile/update" aria-label="ویرایش پروفایل">
              <Settings className="size-4" />
            </Link>
          </Button>
        </div>

        <Link
          href="/profile/wallet"
          className="mt-3 flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 transition hover:bg-white/15"
        >
          <span className="flex items-center gap-2 text-xs text-primary-foreground/85">
            <Wallet className="size-4" />
            کیف پول
          </span>
          <span className="text-sm font-bold">
            {walletBalance.toLocaleString("fa-IR")}
            <span className="mr-1 text-[11px] font-normal text-primary-foreground/75">تومان</span>
          </span>
        </Link>
      </header>

      <div className="space-y-4 px-4 py-4">
        <div className="grid grid-cols-3 gap-2">
          <StatCard
            label="محصولات"
            value={profile?.stats.productsCount ?? 0}
            href="/profile/products"
            tone="primary"
          />
          <StatCard
            label="آگهی‌ها"
            value={profile?.stats.adsCount ?? 0}
            href="/profile/ads"
            tone="secondary"
          />
          <StatCard
            label="علاقه‌مندی"
            value={profile?.stats.savedCount ?? 0}
            href="/profile/bookmarks"
          />
        </div>

        <section className="rounded-2xl border border-border bg-card p-3">
          <h2 className="mb-2 px-1 text-xs font-medium text-muted-foreground">ثبت سریع</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-auto flex-col gap-1.5 rounded-xl border-primary/20 bg-primary/5 py-3"
              onClick={() => router.push("/products/new")}
            >
              <Plus className="size-4 text-primary" />
              <span className="text-xs font-semibold">محصول جدید</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-auto flex-col gap-1.5 rounded-xl border-secondary/25 bg-secondary/5 py-3"
              onClick={() => router.push("/ads/new")}
            >
              <Plus className="size-4 text-secondary" />
              <span className="text-xs font-semibold">آگهی جدید</span>
            </Button>
          </div>
        </section>

        <MenuSection title="حساب کاربری">
          <MenuItem
            icon={<Wallet size={18} />}
            title="کیف پول"
            subtitle={`${walletBalance.toLocaleString("fa-IR")} تومان`}
            href="/profile/wallet"
          />
          <MenuItem icon={<Package size={18} />} title="محصولات من" href="/profile/products" />
          <MenuItem icon={<ShoppingBag size={18} />} title="آگهی‌های من" href="/profile/ads" />
          <MenuItem icon={<Bookmark size={18} />} title="علاقه‌مندی‌ها" href="/profile/bookmarks" />
          <MenuItem
            icon={<Bell size={18} />}
            title="اعلان‌ها"
            badge={badges?.notifications}
            href="/notifications"
          />
          <MenuItem
            icon={<Mail size={18} />}
            title="پیام‌ها"
            badge={badges?.messages}
            href="/chats"
          />
          <MenuItem
            icon={<Headphones size={18} />}
            title="پشتیبانی"
            subtitle="تیکت‌ها و گفتگو با ادمین"
            badge={waitingCount}
            href="/support/tickets"
          />
        </MenuSection>

        <MenuSection title="تنظیمات">
          <MenuItem
            icon={<Settings size={18} />}
            title="ویرایش پروفایل"
            subtitle="نام، تصویر، وضعیت و اعلان‌ها"
            href="/profile/update"
          />
          {profile?.vendor ? (
            <MenuItem
              icon={<MapPin size={18} />}
              title="فروشگاه من"
              subtitle={profile.vendor.name}
              href={`/vendors/${profile.vendor.slug}`}
              highlight
            />
          ) : null}
        </MenuSection>

        {isAdminRole(profile?.role) ? (
          <MenuSection title="مدیریت">
            <MenuItem
              icon={<LayoutDashboard size={18} />}
              title="پنل مدیریت"
              href="/admin"
              highlight
            />
          </MenuSection>
        ) : null}

        <MenuSection>
          <MenuItem
            icon={<LogOut size={18} />}
            title={isLoggingOut ? "در حال خروج..." : "خروج از حساب"}
            onClick={() => logout()}
            danger
          />
        </MenuSection>
      </div>

      <MobileTabBarWithSuspense />
    </div>
  );
};
